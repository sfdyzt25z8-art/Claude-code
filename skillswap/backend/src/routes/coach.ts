import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { forbidden } from "../lib/httpError";
import { askSkillCoach, isAiConfigured } from "../services/skillCoach";

const router = Router();
router.use(requireAuth);

const FREE_DAILY_LIMIT = 12;

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const messages = await prisma.aiMessage.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: "asc" },
      take: 100,
    });
    res.json({ messages, aiConfigured: isAiConfigured() });
  })
);

const sendSchema = z.object({ message: z.string().trim().min(1).max(2000) });

router.post(
  "/message",
  asyncHandler(async (req, res) => {
    const { message } = sendSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      include: { skills: { include: { skill: true } } },
    });
    if (!user) throw forbidden("Not found");

    if (user.plan !== "PRO") {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todaysCount = await prisma.aiMessage.count({
        where: { userId: user.id, role: "user", createdAt: { gte: todayStart } },
      });
      if (todaysCount >= FREE_DAILY_LIMIT) {
        throw forbidden(
          `You've used your ${FREE_DAILY_LIMIT} free SkillCoach messages for today. Upgrade to SkillSwap Pro for unlimited coaching.`
        );
      }
    }

    await prisma.aiMessage.create({ data: { userId: user.id, role: "user", content: message } });

    const history = await prisma.aiMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      take: 20,
    });

    const { reply, demo } = await askSkillCoach(
      {
        firstName: user.firstName,
        teachSkills: user.skills.filter((s) => s.type === "TEACH").map((s) => s.skill.name),
        learnSkills: user.skills.filter((s) => s.type === "LEARN").map((s) => s.skill.name),
        goals: user.goals,
        weeklyHours: user.weeklyHours,
      },
      history.map((h) => ({ role: h.role as "user" | "assistant", content: h.content }))
    );

    const saved = await prisma.aiMessage.create({ data: { userId: user.id, role: "assistant", content: reply } });
    res.status(201).json({ message: saved, demo });
  })
);

router.delete(
  "/",
  asyncHandler(async (req, res) => {
    await prisma.aiMessage.deleteMany({ where: { userId: req.userId! } });
    res.json({ ok: true });
  })
);

export default router;
