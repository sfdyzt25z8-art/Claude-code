export type SkillLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export interface SkillRef {
  skillId: string;
  skillName: string;
  level: SkillLevel;
}

export interface MatchProfile {
  userId: string;
  weeklyHours: number;
  preferredFormats: string[];
  goals: string;
  teach: SkillRef[];
  learn: SkillRef[];
}

export interface MatchResult {
  score: number;
  reasons: string[];
  teachForThem: SkillRef[]; // skills "me" can teach "them"
  learnFromThem: SkillRef[]; // skills "them" can teach "me"
}

const LEVEL_WEIGHT: Record<SkillLevel, number> = { BEGINNER: 1, INTERMEDIATE: 3, ADVANCED: 5 };

const STOPWORDS = new Set([
  "the", "a", "an", "to", "and", "or", "of", "in", "for", "with", "on", "i", "my",
  "want", "would", "like", "learn", "be", "able", "get", "im", "i'm", "so", "that",
  "is", "am", "at", "as", "it", "this", "will", "can",
]);

function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
  );
}

/** Computes a 0-100 compatibility score between two users and explains why. */
export function computeMatch(me: MatchProfile, them: MatchProfile): MatchResult {
  const theirLearnIds = new Set(them.learn.map((s) => s.skillId));
  const myLearnIds = new Set(me.learn.map((s) => s.skillId));

  const teachForThem = me.teach.filter((s) => theirLearnIds.has(s.skillId));
  const learnFromThem = them.teach.filter((s) => myLearnIds.has(s.skillId));

  const reasons: string[] = [];
  let score = 0;

  // Reciprocal skill exchange - the core of the app (up to 50 points)
  const pairCount = Math.min(teachForThem.length, learnFromThem.length);
  const anyOverlap = teachForThem.length + learnFromThem.length;
  const reciprocalScore = pairCount > 0 ? Math.min(50, 25 + pairCount * 15) : Math.min(20, anyOverlap * 10);
  score += reciprocalScore;

  if (teachForThem.length && learnFromThem.length) {
    reasons.push(
      `You can teach them ${listNames(teachForThem)}, and they can teach you ${listNames(learnFromThem)}.`
    );
  } else if (teachForThem.length) {
    reasons.push(`You can teach them ${listNames(teachForThem)} — a great one-way head start.`);
  } else if (learnFromThem.length) {
    reasons.push(`They can teach you ${listNames(learnFromThem)}.`);
  }

  // Teaching level quality (up to 15 points)
  let levelScore = 0;
  for (const s of learnFromThem) levelScore += LEVEL_WEIGHT[s.level];
  levelScore = Math.min(15, levelScore * 1.5);
  score += levelScore;
  const strongTeacher = learnFromThem.find((s) => s.level === "ADVANCED" || s.level === "INTERMEDIATE");
  if (strongTeacher) {
    reasons.push(`They're ${strongTeacher.level.toLowerCase()} level in ${strongTeacher.skillName}, great for teaching it well.`);
  }

  // Shared preferred formats (up to 15 points)
  const sharedFormats = me.preferredFormats.filter((f) => them.preferredFormats.includes(f));
  score += Math.min(15, sharedFormats.length * 6);
  if (sharedFormats.length) {
    reasons.push(`You both like learning via ${sharedFormats.map(formatLabel).join(" and ")}.`);
  }

  // Similar weekly time commitment (up to 10 points)
  const hoursDiff = Math.abs(me.weeklyHours - them.weeklyHours);
  const availabilityScore = hoursDiff <= 1 ? 10 : hoursDiff <= 3 ? 6 : hoursDiff <= 5 ? 3 : 0;
  score += availabilityScore;
  if (availabilityScore >= 6) {
    reasons.push(`You both have a similar weekly time budget (~${them.weeklyHours} hrs/week).`);
  }

  // Shared goal language (up to 10 points)
  const myWords = keywords(me.goals);
  const theirWords = keywords(them.goals);
  const sharedWords = [...myWords].filter((w) => theirWords.has(w));
  score += Math.min(10, sharedWords.length * 3);
  if (sharedWords.length) {
    reasons.push(`Your learning goals overlap around "${sharedWords[0]}".`);
  }

  if (reasons.length === 0) {
    reasons.push("You don't share a direct skill exchange yet, but you're both active learners on SkillSwap.");
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons,
    teachForThem,
    learnFromThem,
  };
}

function listNames(skills: SkillRef[]): string {
  return skills.map((s) => s.skillName).join(", ");
}

function formatLabel(f: string): string {
  switch (f) {
    case "CHAT":
      return "chat";
    case "VIDEO_CALL":
      return "video calls";
    case "IN_PERSON":
      return "in-person meetups";
    case "SHARED_PROJECT":
      return "shared projects";
    default:
      return f.toLowerCase();
  }
}
