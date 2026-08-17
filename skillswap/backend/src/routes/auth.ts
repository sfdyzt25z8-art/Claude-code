import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { signToken } from "../lib/jwt";
import { badRequest, conflict, notFound, unauthorized } from "../lib/httpError";
import { publicUser } from "../lib/safety";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." },
});

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

function setSessionCookie(res: import("express").Response, userId: string) {
  const token = signToken({ userId });
  res.cookie("token", token, COOKIE_OPTS);
  return token;
}

function meResponse(u: {
  id: string; email: string; username: string; firstName: string; bio: string;
  avatarEmoji: string; avatarColor: string; isMinor: boolean; allowInPerson: boolean;
  showOnlineStatus: boolean; discoverable: boolean; goals: string; weeklyHours: number;
  preferredFormats: string; role: string; plan: string; onboardingComplete: boolean;
  currentStreak: number; longestStreak: number; totalLearningMinutes: number; createdAt: Date;
}) {
  return {
    id: u.id,
    email: u.email,
    username: u.username,
    firstName: u.firstName,
    bio: u.bio,
    avatarEmoji: u.avatarEmoji,
    avatarColor: u.avatarColor,
    isMinor: u.isMinor,
    allowInPerson: u.allowInPerson,
    showOnlineStatus: u.showOnlineStatus,
    discoverable: u.discoverable,
    goals: u.goals,
    weeklyHours: u.weeklyHours,
    preferredFormats: JSON.parse(u.preferredFormats || "[]"),
    role: u.role,
    plan: u.plan,
    onboardingComplete: u.onboardingComplete,
    currentStreak: u.currentStreak,
    longestStreak: u.longestStreak,
    totalLearningMinutes: u.totalLearningMinutes,
    memberSince: u.createdAt,
  };
}

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  firstName: z.string().trim().min(1).max(40),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
});

router.post(
  "/signup",
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = signupSchema.parse(req.body);

    const existingEmail = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingEmail) throw conflict("An account with this email already exists");
    const existingUsername = await prisma.user.findUnique({ where: { username: data.username } });
    if (existingUsername) throw conflict("That username is taken");

    const currentYear = new Date().getFullYear();
    const isMinor = !!data.birthYear && currentYear - data.birthYear < 18;

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        username: data.username,
        firstName: data.firstName,
        isMinor,
        allowInPerson: false,
        subscription: { create: { plan: "FREE" } },
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "SYSTEM",
        title: `Welcome to SkillSwap, ${user.firstName}! 👋`,
        body: "Finish onboarding to get your first match suggestions.",
        link: "/onboarding",
      },
    });

    setSessionCookie(res, user.id);
    res.status(201).json({ user: meResponse(user) });
  })
);

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

router.post(
  "/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || user.deletedAt) throw unauthorized("Invalid email or password");

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) throw unauthorized("Invalid email or password");
    if (user.moderationStatus === "BANNED") throw unauthorized("This account has been suspended");

    setSessionCookie(res, user.id);
    res.json({ user: meResponse(user) });
  })
);

router.post("/logout", (_req, res) => {
  res.clearCookie("token", { ...COOKIE_OPTS, maxAge: undefined });
  res.json({ ok: true });
});

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) throw notFound("User not found");
    res.json({ user: meResponse(user) });
  })
);

const forgotSchema = z.object({ email: z.string().trim().toLowerCase().email() });

// In-memory dev store isn't used - tokens are persisted so they survive restarts during a demo.
router.post(
  "/forgot-password",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email } = forgotSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    // Always respond the same way whether or not the account exists, to avoid leaking who has an account.
    if (user) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
      });

      // No email provider is configured for this project, so the reset link is logged
      // server-side instead (dev/demo mode). Wire up a real mail provider in production.
      const resetLink = `${process.env.CORS_ORIGIN?.split(",")[0] || "http://localhost:5173"}/reset-password?token=${rawToken}`;
      console.log(`\n[SkillSwap] Password reset requested for ${email}:\n  ${resetLink}\n`);
    }

    res.json({ ok: true, message: "If that email has an account, a reset link has been sent." });
  })
);

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

router.post(
  "/reset-password",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { token, password } = resetSchema.parse(req.body);
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const record = await prisma.passwordResetToken.findFirst({
      where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
    });
    if (!record) throw badRequest("This reset link is invalid or has expired");

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    ]);

    res.json({ ok: true });
  })
);

export default router;
export { meResponse, setSessionCookie };
