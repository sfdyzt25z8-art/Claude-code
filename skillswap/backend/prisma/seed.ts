import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_PASSWORD = "SkillSwap123!";

type Seed = {
  email: string;
  username: string;
  firstName: string;
  bio: string;
  avatarEmoji: string;
  avatarColor: string;
  goals: string;
  weeklyHours: number;
  preferredFormats: string[];
  teach: { name: string; category: string; level: string }[];
  learn: { name: string; category: string; level: string }[];
};

const users: Seed[] = [
  {
    email: "demo@skillswap.app",
    username: "demo_learner",
    firstName: "Alex",
    bio: "Video editor by trade, trying to finally learn Spanish before a trip.",
    avatarEmoji: "🎬",
    avatarColor: "#6366f1",
    goals: "Learn conversational Spanish for an upcoming trip to Mexico City.",
    weeklyHours: 4,
    preferredFormats: ["VIDEO_CALL", "CHAT"],
    teach: [{ name: "Video Editing", category: "ART_DESIGN", level: "ADVANCED" }],
    learn: [{ name: "Spanish", category: "LANGUAGE", level: "BEGINNER" }],
  },
  {
    email: "maria@skillswap.app",
    username: "maria_habla",
    firstName: "Maria",
    bio: "Native Spanish speaker, love teaching. Trying to get better at video editing for my travel vlog.",
    avatarEmoji: "🌮",
    avatarColor: "#f59e0b",
    goals: "Learn basic video editing to start a travel vlog.",
    weeklyHours: 5,
    preferredFormats: ["VIDEO_CALL", "CHAT"],
    teach: [{ name: "Spanish", category: "LANGUAGE", level: "ADVANCED" }],
    learn: [{ name: "Video Editing", category: "ART_DESIGN", level: "BEGINNER" }],
  },
  {
    email: "sam@skillswap.app",
    username: "sam_codes",
    firstName: "Sam",
    bio: "Backend engineer. Want to finally pick up guitar.",
    avatarEmoji: "💻",
    avatarColor: "#10b981",
    goals: "Play a full song on guitar by the end of the year.",
    weeklyHours: 3,
    preferredFormats: ["VIDEO_CALL", "SHARED_PROJECT"],
    teach: [{ name: "Python", category: "TECHNOLOGY", level: "ADVANCED" }, { name: "Web Development", category: "TECHNOLOGY", level: "INTERMEDIATE" }],
    learn: [{ name: "Guitar", category: "MUSIC", level: "BEGINNER" }],
  },
  {
    email: "jordan@skillswap.app",
    username: "jordan_strums",
    firstName: "Jordan",
    bio: "Play guitar in a local band. Always wanted to learn to code.",
    avatarEmoji: "🎸",
    avatarColor: "#ec4899",
    goals: "Build a simple website for the band.",
    weeklyHours: 4,
    preferredFormats: ["VIDEO_CALL", "IN_PERSON"],
    teach: [{ name: "Guitar", category: "MUSIC", level: "ADVANCED" }],
    learn: [{ name: "Web Development", category: "TECHNOLOGY", level: "BEGINNER" }],
  },
  {
    email: "priya@skillswap.app",
    username: "priya_bakes",
    firstName: "Priya",
    bio: "Home baker. Would love to learn photography to shoot my bakes properly.",
    avatarEmoji: "🍰",
    avatarColor: "#a855f7",
    goals: "Take better photos of my baking for Instagram.",
    weeklyHours: 3,
    preferredFormats: ["CHAT", "IN_PERSON"],
    teach: [{ name: "Baking", category: "COOKING", level: "ADVANCED" }],
    learn: [{ name: "Photography", category: "ART_DESIGN", level: "BEGINNER" }],
  },
  {
    email: "leo@skillswap.app",
    username: "leo_shoots",
    firstName: "Leo",
    bio: "Freelance photographer. Terrible cook - could really use some help.",
    avatarEmoji: "📷",
    avatarColor: "#0ea5e9",
    goals: "Learn to cook actual meals instead of takeout.",
    weeklyHours: 2,
    preferredFormats: ["IN_PERSON", "CHAT"],
    teach: [{ name: "Photography", category: "ART_DESIGN", level: "ADVANCED" }],
    learn: [{ name: "Baking", category: "COOKING", level: "BEGINNER" }, { name: "Spanish", category: "LANGUAGE", level: "BEGINNER" }],
  },
];

async function main() {
  console.log("Seeding SkillSwap demo data...");
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const createdUsers: Record<string, string> = {};

  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      createdUsers[u.username] = existing.id;
      continue;
    }

    const user = await prisma.user.create({
      data: {
        email: u.email,
        passwordHash,
        username: u.username,
        firstName: u.firstName,
        bio: u.bio,
        avatarEmoji: u.avatarEmoji,
        avatarColor: u.avatarColor,
        goals: u.goals,
        weeklyHours: u.weeklyHours,
        preferredFormats: JSON.stringify(u.preferredFormats),
        onboardingComplete: true,
        currentStreak: Math.floor(Math.random() * 6) + 1,
        longestStreak: Math.floor(Math.random() * 10) + 3,
        totalLearningMinutes: Math.floor(Math.random() * 400) + 30,
        subscription: { create: { plan: "FREE" } },
      },
    });
    createdUsers[u.username] = user.id;

    for (const t of [...u.teach.map((s) => ({ ...s, type: "TEACH" as const })), ...u.learn.map((s) => ({ ...s, type: "LEARN" as const }))]) {
      let skill = await prisma.skill.findFirst({ where: { name: t.name } });
      if (!skill) skill = await prisma.skill.create({ data: { name: t.name, category: t.category as any } });
      await prisma.userSkill.create({
        data: { userId: user.id, skillId: skill.id, type: t.type, level: t.level as any },
      });
    }

    await prisma.learningGoal.create({
      data: { userId: user.id, title: u.goals, status: "ACTIVE", progress: Math.floor(Math.random() * 60) },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "SYSTEM",
        title: `Welcome to SkillSwap, ${u.firstName}! 👋`,
        body: "Check out your recommended matches on the Discover page.",
        link: "/discover",
      },
    });
  }

  // Connect demo_learner <-> maria_habla with a conversation + messages + a scheduled session.
  const alexId = createdUsers["demo_learner"];
  const mariaId = createdUsers["maria_habla"];
  if (alexId && mariaId) {
    const [userAId, userBId] = [alexId, mariaId].sort();
    const conv = await prisma.conversation.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      update: {},
      create: { userAId, userBId },
    });

    const existingMsgs = await prisma.message.count({ where: { conversationId: conv.id } });
    if (existingMsgs === 0) {
      await prisma.message.create({ data: { conversationId: conv.id, senderId: mariaId, body: "¡Hola! Saw we're a match — want to trade Spanish for video editing tips? 😊" } });
      await prisma.message.create({ data: { conversationId: conv.id, senderId: alexId, body: "Yes! I'd love that. I'm free most evenings this week for a video call." } });
      await prisma.message.create({ data: { conversationId: conv.id, senderId: mariaId, body: "Perfect, let's do Thursday. I'll teach you some basics first!" } });
      await prisma.conversation.update({ where: { id: conv.id }, data: { lastMessageAt: new Date() } });
    }

    const spanishSkill = await prisma.skill.findFirst({ where: { name: "Spanish" } });
    if (spanishSkill) {
      const existingSession = await prisma.learningSession.findFirst({ where: { hostId: mariaId, partnerId: alexId } });
      if (!existingSession) {
        const scheduledAt = new Date();
        scheduledAt.setDate(scheduledAt.getDate() + 3);
        scheduledAt.setHours(18, 0, 0, 0);
        await prisma.learningSession.create({
          data: {
            hostId: mariaId,
            partnerId: alexId,
            skillId: spanishSkill.id,
            topic: "Spanish basics: greetings & introductions",
            scheduledAt,
            durationMinutes: 45,
            format: "ONLINE",
            goals: "Learn how to introduce myself and order food in Spanish.",
          },
        });

        const past = new Date();
        past.setDate(past.getDate() - 4);
        await prisma.learningSession.create({
          data: {
            hostId: mariaId,
            partnerId: alexId,
            skillId: spanishSkill.id,
            topic: "Spanish pronunciation basics",
            scheduledAt: past,
            durationMinutes: 30,
            format: "ONLINE",
            status: "COMPLETED",
          },
        });
      }
    }
  }

  console.log("Seed complete.");
  console.log(`\nDemo accounts (password: ${DEMO_PASSWORD}):`);
  for (const u of users) console.log(`  ${u.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
