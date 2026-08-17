import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { ACHIEVEMENTS, evaluateAchievements } from "../services/achievements";

const router = Router();
router.use(requireAuth);

router.get(
  "/",
  asyncHandler(async (req, res) => {
    await evaluateAchievements(req.userId!);

    const [user, teachCount, learnCount, activeGoals, completedGoals, completedSessions, earned] = await Promise.all([
      prisma.user.findUnique({ where: { id: req.userId! } }),
      prisma.userSkill.count({ where: { userId: req.userId!, type: "TEACH" } }),
      prisma.userSkill.count({ where: { userId: req.userId!, type: "LEARN" } }),
      prisma.learningGoal.count({ where: { userId: req.userId!, status: "ACTIVE" } }),
      prisma.learningGoal.count({ where: { userId: req.userId!, status: "COMPLETED" } }),
      prisma.learningSession.findMany({
        where: { status: "COMPLETED", OR: [{ hostId: req.userId! }, { partnerId: req.userId! }] },
        include: { skill: true },
      }),
      prisma.userAchievement.findMany({ where: { userId: req.userId! } }),
    ]);

    const earnedKeys = new Set(earned.map((e) => e.badgeKey));
    const badges = ACHIEVEMENTS.map((a) => ({
      ...a,
      earned: earnedKeys.has(a.key),
      earnedAt: earned.find((e) => e.badgeKey === a.key)?.earnedAt ?? null,
    }));

    const base = {
      skillsTeaching: teachCount,
      skillsLearning: learnCount,
      activeGoals,
      completedGoals,
      sessionsCompleted: completedSessions.length,
      learningHours: Math.round(((user?.totalLearningMinutes ?? 0) / 60) * 10) / 10,
      currentStreak: user?.currentStreak ?? 0,
      longestStreak: user?.longestStreak ?? 0,
      badges,
      isPro: user?.plan === "PRO",
    };

    if (user?.plan !== "PRO") {
      return res.json({ progress: base });
    }

    // Pro: detailed analytics breakdown by skill and by week.
    const bySkill = new Map<string, number>();
    for (const s of completedSessions) {
      bySkill.set(s.skill.name, (bySkill.get(s.skill.name) || 0) + s.durationMinutes);
    }
    const weekBuckets: { weekStart: string; minutes: number }[] = [];
    const now = new Date();
    for (let i = 7; i >= 0; i--) {
      const start = new Date(now);
      start.setDate(start.getDate() - start.getDay() - i * 7);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start.getTime() + 7 * 86400000);
      const minutes = completedSessions
        .filter((s) => s.scheduledAt >= start && s.scheduledAt < end)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      weekBuckets.push({ weekStart: start.toISOString().slice(0, 10), minutes });
    }

    res.json({
      progress: {
        ...base,
        analytics: {
          minutesBySkill: Array.from(bySkill.entries()).map(([skill, minutes]) => ({ skill, minutes })),
          minutesByWeek: weekBuckets,
        },
      },
    });
  })
);

export default router;
