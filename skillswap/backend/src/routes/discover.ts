import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../middleware/asyncHandler";
import { requireAuth } from "../middleware/auth";
import { blockedUserIds, publicUser } from "../lib/safety";
import { computeMatch, MatchProfile, SkillRef } from "../services/matching";
import { notFound } from "../lib/httpError";

const router = Router();
router.use(requireAuth);

async function buildProfile(userId: string): Promise<MatchProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { skills: { include: { skill: true } } },
  });
  if (!user) return null;

  const toRef = (type: "TEACH" | "LEARN"): SkillRef[] =>
    user.skills
      .filter((s) => s.type === type)
      .map((s) => ({ skillId: s.skillId, skillName: s.skill.name, level: s.level as any }));

  return {
    userId: user.id,
    weeklyHours: user.weeklyHours,
    preferredFormats: JSON.parse(user.preferredFormats || "[]"),
    goals: user.goals,
    teach: toRef("TEACH"),
    learn: toRef("LEARN"),
  };
}

router.get(
  "/discover",
  asyncHandler(async (req, res) => {
    const q = ((req.query.q as string) || "").trim().toLowerCase();
    const category = req.query.category as string | undefined;
    const level = req.query.level as string | undefined;
    const format = req.query.format as string | undefined;

    const blocked = await blockedUserIds(req.userId!);
    const me = await buildProfile(req.userId!);
    if (!me) throw notFound("User not found");

    const candidates = await prisma.user.findMany({
      where: {
        id: { notIn: [req.userId!, ...blocked] },
        discoverable: true,
        deletedAt: null,
        moderationStatus: { in: ["ACTIVE", "WARNED"] },
      },
      include: { skills: { include: { skill: true } } },
      take: 200,
    });

    let results = candidates.map((u) => {
      const teach: SkillRef[] = u.skills
        .filter((s) => s.type === "TEACH")
        .map((s) => ({ skillId: s.skillId, skillName: s.skill.name, level: s.level as any }));
      const learn: SkillRef[] = u.skills
        .filter((s) => s.type === "LEARN")
        .map((s) => ({ skillId: s.skillId, skillName: s.skill.name, level: s.level as any }));

      const profile: MatchProfile = {
        userId: u.id,
        weeklyHours: u.weeklyHours,
        preferredFormats: JSON.parse(u.preferredFormats || "[]"),
        goals: u.goals,
        teach,
        learn,
      };
      const match = computeMatch(me, profile);
      return { user: u, match };
    });

    if (q) {
      results = results.filter(({ user, match }) => {
        const haystack = [
          user.username,
          user.firstName,
          user.goals,
          ...user.skills.map((s) => s.skill.name),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }
    if (category) {
      results = results.filter(({ user }) => user.skills.some((s) => s.skill.category === category));
    }
    if (level) {
      results = results.filter(({ user }) => user.skills.some((s) => s.type === "TEACH" && s.level === level));
    }
    if (format) {
      results = results.filter(({ user }) => JSON.parse(user.preferredFormats || "[]").includes(format));
    }

    results.sort((a, b) => b.match.score - a.match.score);

    res.json({
      results: results.slice(0, 60).map(({ user, match }) => ({
        ...publicUser(user),
        teachSkills: user.skills.filter((s) => s.type === "TEACH").map((s) => ({ name: s.skill.name, level: s.level, category: s.skill.category })),
        learnSkills: user.skills.filter((s) => s.type === "LEARN").map((s) => ({ name: s.skill.name, level: s.level, category: s.skill.category })),
        compatibility: match.score,
        matchReasons: match.reasons,
      })),
    });
  })
);

router.get(
  "/matches",
  asyncHandler(async (req, res) => {
    const blocked = await blockedUserIds(req.userId!);
    const me = await buildProfile(req.userId!);
    if (!me) throw notFound("User not found");

    const candidates = await prisma.user.findMany({
      where: {
        id: { notIn: [req.userId!, ...blocked] },
        discoverable: true,
        deletedAt: null,
        moderationStatus: { in: ["ACTIVE", "WARNED"] },
      },
      include: { skills: { include: { skill: true } } },
      take: 200,
    });

    const scored = candidates
      .map((u) => {
        const teach: SkillRef[] = u.skills
          .filter((s) => s.type === "TEACH")
          .map((s) => ({ skillId: s.skillId, skillName: s.skill.name, level: s.level as any }));
        const learn: SkillRef[] = u.skills
          .filter((s) => s.type === "LEARN")
          .map((s) => ({ skillId: s.skillId, skillName: s.skill.name, level: s.level as any }));
        const profile: MatchProfile = {
          userId: u.id,
          weeklyHours: u.weeklyHours,
          preferredFormats: JSON.parse(u.preferredFormats || "[]"),
          goals: u.goals,
          teach,
          learn,
        };
        return { user: u, match: computeMatch(me, profile) };
      })
      .filter(({ match }) => match.teachForThem.length > 0 || match.learnFromThem.length > 0)
      .sort((a, b) => b.match.score - a.match.score)
      .slice(0, 20);

    // Persist/refresh Match rows so "connect" has something to reference.
    for (const { user, match } of scored) {
      await prisma.match.upsert({
        where: { userAId_userBId: { userAId: req.userId!, userBId: user.id } },
        update: { score: match.score, reasons: JSON.stringify(match.reasons) },
        create: {
          userAId: req.userId!,
          userBId: user.id,
          score: match.score,
          reasons: JSON.stringify(match.reasons),
        },
      });
    }

    const matchRows = await prisma.match.findMany({
      where: { userAId: req.userId!, userBId: { in: scored.map((s) => s.user.id) } },
    });
    const statusByUser = new Map(matchRows.map((m) => [m.userBId, m.status]));

    res.json({
      matches: scored.map(({ user, match }) => ({
        ...publicUser(user),
        teachSkills: user.skills.filter((s) => s.type === "TEACH").map((s) => ({ name: s.skill.name, level: s.level })),
        learnSkills: user.skills.filter((s) => s.type === "LEARN").map((s) => ({ name: s.skill.name, level: s.level })),
        compatibility: match.score,
        matchReasons: match.reasons,
        youTeachThem: match.teachForThem.map((s) => s.skillName),
        theyTeachYou: match.learnFromThem.map((s) => s.skillName),
        status: statusByUser.get(user.id) || "SUGGESTED",
      })),
    });
  })
);

router.post(
  "/matches/:otherUserId/connect",
  asyncHandler(async (req, res) => {
    const otherUserId = req.params.otherUserId;
    const other = await prisma.user.findUnique({ where: { id: otherUserId } });
    if (!other || other.deletedAt) throw notFound("User not found");

    await prisma.match.upsert({
      where: { userAId_userBId: { userAId: req.userId!, userBId: otherUserId } },
      update: { status: "CONNECTED" },
      create: { userAId: req.userId!, userBId: otherUserId, score: 0, reasons: "[]", status: "CONNECTED" },
    });

    const [userAId, userBId] = [req.userId!, otherUserId].sort();
    const conversation = await prisma.conversation.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      update: { deletedByA: false, deletedByB: false },
      create: { userAId, userBId },
    });

    await prisma.notification.create({
      data: {
        userId: otherUserId,
        type: "NEW_MATCH",
        title: "You have a new SkillSwap match! 🎉",
        body: "Someone wants to connect and start swapping skills.",
        link: "/messages",
      },
    });

    res.json({ ok: true, conversationId: conversation.id });
  })
);

router.post(
  "/matches/:otherUserId/dismiss",
  asyncHandler(async (req, res) => {
    const otherUserId = req.params.otherUserId;
    await prisma.match.upsert({
      where: { userAId_userBId: { userAId: req.userId!, userBId: otherUserId } },
      update: { status: "DISMISSED" },
      create: { userAId: req.userId!, userBId: otherUserId, score: 0, reasons: "[]", status: "DISMISSED" },
    });
    res.json({ ok: true });
  })
);

export default router;
