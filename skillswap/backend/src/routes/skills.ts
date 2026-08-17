import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { notFound } from "../lib/httpError";

const router = Router();

const CATEGORIES = [
  "TECHNOLOGY", "LANGUAGE", "MUSIC", "ART_DESIGN", "BUSINESS",
  "FITNESS_HEALTH", "COOKING", "WRITING", "ACADEMIC", "LIFESTYLE", "OTHER",
] as const;
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

// Public catalog - lets the client build autocomplete/typeahead without auth.
router.get(
  "/catalog",
  asyncHandler(async (req, res) => {
    const q = (req.query.q as string | undefined)?.trim();
    const skills = await prisma.skill.findMany({
      where: q ? { name: { contains: q } } : undefined,
      orderBy: { name: "asc" },
      take: 100,
    });
    res.json({ skills });
  })
);

router.use(requireAuth);

const skillCreateSchema = z.object({
  name: z.string().trim().min(2).max(60),
  category: z.enum(CATEGORIES).default("OTHER"),
});

async function findOrCreateSkill(name: string, category: (typeof CATEGORIES)[number]) {
  const normalized = name.trim();
  const existing = await prisma.skill.findFirst({ where: { name: { equals: normalized } } });
  if (existing) return existing;
  return prisma.skill.create({ data: { name: normalized, category } });
}

const userSkillSchema = z.object({
  name: z.string().trim().min(2).max(60),
  category: z.enum(CATEGORIES).default("OTHER"),
  type: z.enum(["TEACH", "LEARN"]),
  level: z.enum(LEVELS).default("BEGINNER"),
});

router.get(
  "/mine",
  asyncHandler(async (req, res) => {
    const skills = await prisma.userSkill.findMany({
      where: { userId: req.userId! },
      include: { skill: true },
      orderBy: { createdAt: "asc" },
    });
    res.json({ skills });
  })
);

router.post(
  "/mine",
  asyncHandler(async (req, res) => {
    const data = userSkillSchema.parse(req.body);
    const skill = await findOrCreateSkill(data.name, data.category);
    const userSkill = await prisma.userSkill.upsert({
      where: { userId_skillId_type: { userId: req.userId!, skillId: skill.id, type: data.type } },
      update: { level: data.level },
      create: { userId: req.userId!, skillId: skill.id, type: data.type, level: data.level },
      include: { skill: true },
    });
    res.status(201).json({ skill: userSkill });
  })
);

router.delete(
  "/mine/:id",
  asyncHandler(async (req, res) => {
    const userSkill = await prisma.userSkill.findUnique({ where: { id: req.params.id } });
    if (!userSkill || userSkill.userId !== req.userId) throw notFound("Skill not found");
    await prisma.userSkill.delete({ where: { id: userSkill.id } });
    res.json({ ok: true });
  })
);

// ---------- Learning goals ----------

const goalSchema = z.object({
  title: z.string().trim().min(2).max(120),
  skillId: z.string().optional(),
  targetDate: z.string().datetime().optional(),
});

router.get(
  "/goals",
  asyncHandler(async (req, res) => {
    const goals = await prisma.learningGoal.findMany({
      where: { userId: req.userId! },
      include: { skill: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ goals });
  })
);

router.post(
  "/goals",
  asyncHandler(async (req, res) => {
    const data = goalSchema.parse(req.body);
    const goal = await prisma.learningGoal.create({
      data: {
        userId: req.userId!,
        title: data.title,
        skillId: data.skillId,
        targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
      },
      include: { skill: true },
    });
    res.status(201).json({ goal });
  })
);

const goalUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  targetDate: z.string().datetime().nullable().optional(),
});

router.patch(
  "/goals/:id",
  asyncHandler(async (req, res) => {
    const goal = await prisma.learningGoal.findUnique({ where: { id: req.params.id } });
    if (!goal || goal.userId !== req.userId) throw notFound("Goal not found");
    const data = goalUpdateSchema.parse(req.body);

    const updated = await prisma.learningGoal.update({
      where: { id: goal.id },
      data: {
        ...data,
        progress: data.status === "COMPLETED" ? 100 : data.progress,
        targetDate: data.targetDate === undefined ? undefined : data.targetDate ? new Date(data.targetDate) : null,
      },
      include: { skill: true },
    });

    if (data.status === "COMPLETED") {
      const { evaluateAchievements } = await import("../services/achievements");
      await evaluateAchievements(req.userId!);
    }

    res.json({ goal: updated });
  })
);

router.delete(
  "/goals/:id",
  asyncHandler(async (req, res) => {
    const goal = await prisma.learningGoal.findUnique({ where: { id: req.params.id } });
    if (!goal || goal.userId !== req.userId) throw notFound("Goal not found");
    await prisma.learningGoal.delete({ where: { id: goal.id } });
    res.json({ ok: true });
  })
);

export default router;
