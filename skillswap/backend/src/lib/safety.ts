import { prisma } from "./prisma";

/** True if either user has blocked the other. */
export async function isBlockedEitherWay(userId: string, otherId: string): Promise<boolean> {
  const block = await prisma.block.findFirst({
    where: {
      OR: [
        { blockerId: userId, blockedId: otherId },
        { blockerId: otherId, blockedId: userId },
      ],
    },
  });
  return !!block;
}

export async function blockedUserIds(userId: string): Promise<Set<string>> {
  const blocks = await prisma.block.findMany({
    where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
  });
  const ids = new Set<string>();
  for (const b of blocks) {
    ids.add(b.blockerId === userId ? b.blockedId : b.blockerId);
  }
  return ids;
}

/** Public-safe user projection - never leak email, password hash, etc. */
export function publicUser(u: {
  id: string;
  username: string;
  firstName: string;
  bio: string;
  avatarEmoji: string;
  avatarColor: string;
  goals: string;
  weeklyHours: number;
  preferredFormats: string;
  plan: string;
  createdAt: Date;
}) {
  return {
    id: u.id,
    username: u.username,
    firstName: u.firstName,
    bio: u.bio,
    avatarEmoji: u.avatarEmoji,
    avatarColor: u.avatarColor,
    goals: u.goals,
    weeklyHours: u.weeklyHours,
    preferredFormats: JSON.parse(u.preferredFormats || "[]"),
    isPro: u.plan === "PRO",
    memberSince: u.createdAt,
  };
}
