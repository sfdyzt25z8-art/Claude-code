import { prisma } from "../lib/prisma";

export interface AchievementDef {
  key: string;
  emoji: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { key: "first_skill_learned", emoji: "🏅", title: "First Skill Learned", description: "Completed your first learning session." },
  { key: "streak_7", emoji: "🔥", title: "7-Day Learning Streak", description: "Learned something 7 days in a row." },
  { key: "sessions_10", emoji: "📚", title: "10 Sessions Completed", description: "Completed 10 learning sessions." },
  { key: "skill_mentor", emoji: "🌟", title: "Skill Mentor", description: "Taught a skill you know in 5 completed sessions." },
  { key: "project_completed", emoji: "🚀", title: "Project Completed", description: "Marked a learning goal as completed." },
];

/** Re-evaluates a user's stats and awards any newly-earned badges. Returns the newly earned ones. */
export async function evaluateAchievements(userId: string): Promise<AchievementDef[]> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return [];

  const [completedSessions, completedGoals, teachSkillIds, already] = await Promise.all([
    prisma.learningSession.findMany({
      where: { status: "COMPLETED", OR: [{ hostId: userId }, { partnerId: userId }] },
    }),
    prisma.learningGoal.count({ where: { userId, status: "COMPLETED" } }),
    prisma.userSkill.findMany({ where: { userId, type: "TEACH" }, select: { skillId: true } }),
    prisma.userAchievement.findMany({ where: { userId }, select: { badgeKey: true } }),
  ]);

  const already_keys = new Set(already.map((a) => a.badgeKey));
  const teachIds = new Set(teachSkillIds.map((s) => s.skillId));
  const taughtSessions = completedSessions.filter((s) => teachIds.has(s.skillId) && s.hostId === userId);

  const earned: string[] = [];
  if (completedSessions.length >= 1) earned.push("first_skill_learned");
  if (user.currentStreak >= 7) earned.push("streak_7");
  if (completedSessions.length >= 10) earned.push("sessions_10");
  if (taughtSessions.length >= 5) earned.push("skill_mentor");
  if (completedGoals >= 1) earned.push("project_completed");

  const newlyEarnedKeys = earned.filter((k) => !already_keys.has(k));
  if (newlyEarnedKeys.length === 0) return [];

  // Note: SQLite's Prisma connector doesn't support skipDuplicates; newlyEarnedKeys is
  // already filtered against existing rows above, so a plain createMany is safe here.
  await prisma.userAchievement.createMany({
    data: newlyEarnedKeys.map((badgeKey) => ({ userId, badgeKey })),
  });

  for (const key of newlyEarnedKeys) {
    const def = ACHIEVEMENTS.find((a) => a.key === key)!;
    await prisma.notification.create({
      data: {
        userId,
        type: "ACHIEVEMENT_EARNED",
        title: `${def.emoji} Badge earned: ${def.title}`,
        body: def.description,
        link: "/progress",
      },
    });
  }

  return ACHIEVEMENTS.filter((a) => newlyEarnedKeys.includes(a.key));
}

/** Updates the user's daily learning streak based on today's completed activity. */
export async function bumpStreak(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return;

  const today = startOfDay(new Date());
  const last = user.lastSessionDate ? startOfDay(user.lastSessionDate) : null;

  if (last && sameDay(last, today)) return; // already counted today

  const isConsecutive = last && diffInDays(last, today) === 1;
  const newStreak = isConsecutive ? user.currentStreak + 1 : 1;

  await prisma.user.update({
    where: { id: userId },
    data: {
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, user.longestStreak),
      lastSessionDate: today,
    },
  });
}

function startOfDay(d: Date): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}
function sameDay(a: Date, b: Date): boolean {
  return a.getTime() === b.getTime();
}
function diffInDays(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}
