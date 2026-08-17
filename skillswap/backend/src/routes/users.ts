import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { badRequest, notFound, unauthorized } from "../lib/httpError";
import { meResponse } from "./auth";

const router = Router();
router.use(requireAuth);

const LEARNING_FORMATS = ["CHAT", "VIDEO_CALL", "IN_PERSON", "SHARED_PROJECT"] as const;

const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(40).optional(),
  bio: z.string().trim().max(280).optional(),
  avatarEmoji: z.string().trim().max(8).optional(),
  avatarColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  goals: z.string().trim().max(500).optional(),
  weeklyHours: z.number().int().min(1).max(40).optional(),
  preferredFormats: z.array(z.enum(LEARNING_FORMATS)).optional(),
  allowInPerson: z.boolean().optional(),
  showOnlineStatus: z.boolean().optional(),
  discoverable: z.boolean().optional(),
  onboardingComplete: z.boolean().optional(),
});

router.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const data = profileSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!existing) throw notFound("User not found");

    // Safety default: minors can never enable unrestricted in-person contact.
    const allowInPerson = existing.isMinor ? false : data.allowInPerson ?? existing.allowInPerson;

    const user = await prisma.user.update({
      where: { id: req.userId! },
      data: {
        ...data,
        allowInPerson,
        preferredFormats: data.preferredFormats ? JSON.stringify(data.preferredFormats) : undefined,
      },
    });
    res.json({ user: meResponse(user) });
  })
);

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

router.post(
  "/me/change-password",
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = passwordChangeSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) throw notFound("User not found");
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw unauthorized("Current password is incorrect");
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ ok: true });
  })
);

const deleteSchema = z.object({ password: z.string().min(1) });

router.delete(
  "/me",
  asyncHandler(async (req, res) => {
    const { password } = deleteSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    if (!user) throw notFound("User not found");
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw badRequest("Password is incorrect");

    // Anonymize + soft-delete rather than hard-delete, so counterparties' conversations/sessions
    // don't break, while removing all personally-identifying and discoverable data.
    await prisma.user.update({
      where: { id: user.id },
      data: {
        email: `deleted-${user.id}@skillswap.invalid`,
        passwordHash: "deleted",
        username: `deleted_${user.id.slice(0, 8)}`,
        firstName: "Deleted User",
        bio: "",
        goals: "",
        discoverable: false,
        deletedAt: new Date(),
      },
    });
    res.clearCookie("token");
    res.json({ ok: true });
  })
);

router.get(
  "/notifications",
  asyncHandler(async (req, res) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json({ notifications });
  })
);

router.post(
  "/notifications/read-all",
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.userId!, readAt: null },
      data: { readAt: new Date() },
    });
    res.json({ ok: true });
  })
);

router.post(
  "/notifications/:id/read",
  asyncHandler(async (req, res) => {
    const notif = await prisma.notification.findUnique({ where: { id: req.params.id } });
    if (!notif || notif.userId !== req.userId) throw notFound("Notification not found");
    await prisma.notification.update({ where: { id: notif.id }, data: { readAt: new Date() } });
    res.json({ ok: true });
  })
);

export default router;
