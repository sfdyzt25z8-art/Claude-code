import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { badRequest, forbidden, notFound } from "../lib/httpError";
import { bumpStreak, evaluateAchievements } from "../services/achievements";
import { isBlockedEitherWay } from "../lib/safety";

const router = Router();
router.use(requireAuth);

const CATEGORIES = [
  "TECHNOLOGY", "LANGUAGE", "MUSIC", "ART_DESIGN", "BUSINESS",
  "FITNESS_HEALTH", "COOKING", "WRITING", "ACADEMIC", "LIFESTYLE", "OTHER",
] as const;

async function resolveSkillId(skillId: string | undefined, skillName: string | undefined) {
  if (skillId) return skillId;
  if (skillName) {
    const existing = await prisma.skill.findFirst({ where: { name: { equals: skillName.trim() } } });
    if (existing) return existing.id;
    const created = await prisma.skill.create({ data: { name: skillName.trim(), category: "OTHER" } });
    return created.id;
  }
  throw badRequest("skillId or skillName is required");
}

const createSchema = z.object({
  skillId: z.string().optional(),
  skillName: z.string().optional(),
  topic: z.string().trim().min(2).max(120),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(10).max(480).default(30),
  format: z.enum(["ONLINE", "IN_PERSON"]).default("ONLINE"),
  goals: z.string().trim().max(500).default(""),
  partnerId: z.string().optional(),
  recurrence: z.enum(["NONE", "WEEKLY", "BIWEEKLY"]).default("NONE"),
  recurrenceEndDate: z.string().datetime().optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createSchema.parse(req.body);
    const skillId = await resolveSkillId(data.skillId, data.skillName);

    if (data.format === "IN_PERSON") {
      const me = await prisma.user.findUnique({ where: { id: req.userId! } });
      if (me?.isMinor) throw forbidden("In-person sessions are disabled for accounts under 18");
    }

    if (data.partnerId) {
      if (await isBlockedEitherWay(req.userId!, data.partnerId)) {
        throw forbidden("You can't schedule a session with this user");
      }
    }

    const occurrences: Date[] = [new Date(data.scheduledAt)];
    if (data.recurrence !== "NONE" && data.recurrenceEndDate) {
      const stepDays = data.recurrence === "WEEKLY" ? 7 : 14;
      const end = new Date(data.recurrenceEndDate);
      let next = new Date(occurrences[0]);
      for (let i = 0; i < 51; i++) {
        next = new Date(next.getTime() + stepDays * 86400000);
        if (next > end) break;
        occurrences.push(next);
      }
    }

    const created = await prisma.$transaction(
      occurrences.map((date) =>
        prisma.learningSession.create({
          data: {
            hostId: req.userId!,
            partnerId: data.partnerId,
            skillId,
            topic: data.topic,
            scheduledAt: date,
            durationMinutes: data.durationMinutes,
            format: data.format,
            goals: data.goals,
            recurrence: data.recurrence,
            recurrenceEndDate: data.recurrenceEndDate ? new Date(data.recurrenceEndDate) : undefined,
          },
          include: { skill: true, host: true, partner: true },
        })
      )
    );

    if (data.partnerId) {
      await prisma.notification.create({
        data: {
          userId: data.partnerId,
          type: "SESSION_INVITE",
          title: "New learning session scheduled",
          body: `${created[0].host.firstName} scheduled "${data.topic}" with you.`,
          link: "/planner",
        },
      });
    }

    res.status(201).json({ sessions: created.map(sanitize) });
  })
);

function sanitize(s: any) {
  return {
    id: s.id,
    hostId: s.hostId,
    hostName: s.host?.firstName,
    partnerId: s.partnerId,
    partnerName: s.partner?.firstName,
    skill: s.skill ? { id: s.skill.id, name: s.skill.name, category: s.skill.category } : undefined,
    topic: s.topic,
    scheduledAt: s.scheduledAt,
    durationMinutes: s.durationMinutes,
    format: s.format,
    goals: s.goals,
    status: s.status,
    recurrence: s.recurrence,
    createdAt: s.createdAt,
  };
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { from, to, status } = req.query as { from?: string; to?: string; status?: string };
    const sessions = await prisma.learningSession.findMany({
      where: {
        OR: [{ hostId: req.userId! }, { partnerId: req.userId! }],
        status: status ? (status as any) : undefined,
        scheduledAt: {
          gte: from ? new Date(from) : undefined,
          lte: to ? new Date(to) : undefined,
        },
      },
      include: { skill: true, host: true, partner: true },
      orderBy: { scheduledAt: "asc" },
    });
    res.json({ sessions: sessions.map(sanitize) });
  })
);

async function loadOwnedSession(id: string, userId: string) {
  const session = await prisma.learningSession.findUnique({
    where: { id },
    include: { skill: true, host: true, partner: true },
  });
  if (!session || (session.hostId !== userId && session.partnerId !== userId)) {
    throw notFound("Session not found");
  }
  return session;
}

const updateSchema = z.object({
  topic: z.string().trim().min(2).max(120).optional(),
  scheduledAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(10).max(480).optional(),
  format: z.enum(["ONLINE", "IN_PERSON"]).optional(),
  goals: z.string().trim().max(500).optional(),
  status: z.enum(["SCHEDULED", "COMPLETED", "CANCELLED"]).optional(),
});

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const session = await loadOwnedSession(req.params.id, req.userId!);
    const data = updateSchema.parse(req.body);

    const updated = await prisma.learningSession.update({
      where: { id: session.id },
      data: { ...data, scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined },
      include: { skill: true, host: true, partner: true },
    });

    if (data.status === "COMPLETED" && session.status !== "COMPLETED") {
      const participants = [session.hostId, session.partnerId].filter(Boolean) as string[];
      for (const uid of participants) {
        await prisma.user.update({
          where: { id: uid },
          data: { totalLearningMinutes: { increment: session.durationMinutes } },
        });
        await bumpStreak(uid);
        await evaluateAchievements(uid);
      }
    }

    res.json({ session: sanitize(updated) });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const session = await loadOwnedSession(req.params.id, req.userId!);
    await prisma.learningSession.delete({ where: { id: session.id } });
    res.json({ ok: true });
  })
);

const noteSchema = z.object({ content: z.string().trim().min(1).max(2000) });

router.get(
  "/:id/notes",
  asyncHandler(async (req, res) => {
    await loadOwnedSession(req.params.id, req.userId!);
    const note = await prisma.sessionNote.findUnique({
      where: { sessionId_userId: { sessionId: req.params.id, userId: req.userId! } },
    });
    res.json({ note });
  })
);

router.put(
  "/:id/notes",
  asyncHandler(async (req, res) => {
    await loadOwnedSession(req.params.id, req.userId!);
    const { content } = noteSchema.parse(req.body);
    const note = await prisma.sessionNote.upsert({
      where: { sessionId_userId: { sessionId: req.params.id, userId: req.userId! } },
      update: { content },
      create: { sessionId: req.params.id, userId: req.userId!, content },
    });
    res.json({ note });
  })
);

export default router;
