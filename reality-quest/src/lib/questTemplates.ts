import type { Difficulty, QuestCategory, QuestPreset } from '@/types';
import { suggestedXpForDifficulty } from '@/lib/leveling';

interface TemplateSeed {
  keywords: string[];
  category: QuestCategory;
  quests: { title: string; description: string; difficulty: Difficulty }[];
}

/** Predefined quest templates, grouped by topic keywords. This is the
 * zero-configuration fallback for Quest Master and also seeds onboarding. */
const TEMPLATE_LIBRARY: TemplateSeed[] = [
  {
    keywords: ['study', 'science', 'exam', 'test', 'homework', 'class', 'school', 'learn', 'math', 'read'],
    category: 'school',
    quests: [
      { title: 'Review your notes', description: 'Skim through your most recent notes for 15 minutes.', difficulty: 'easy' },
      { title: 'Complete 10 practice questions', description: 'Work through a set of practice problems on the topic.', difficulty: 'medium' },
      { title: 'Make a summary sheet', description: 'Condense the key ideas into a one-page summary you can review later.', difficulty: 'medium' },
      { title: 'Teach it to someone else', description: 'Explain the topic out loud to a friend, family member, or even a pet — teaching cements learning.', difficulty: 'hard' },
      { title: 'Finish a full study session', description: 'Complete a focused 45-minute study block with no distractions.', difficulty: 'epic' },
    ],
  },
  {
    keywords: ['fitness', 'exercise', 'workout', 'run', 'gym', 'walk', 'stretch', 'yoga', 'health'],
    category: 'fitness',
    quests: [
      { title: 'Take a 10-minute walk', description: 'Step outside (or pace indoors) for 10 minutes of movement.', difficulty: 'easy' },
      { title: 'Do a stretching routine', description: 'Follow a 15-minute stretch or mobility routine.', difficulty: 'easy' },
      { title: 'Complete a home workout', description: 'Do a 20-30 minute bodyweight workout at a comfortable pace.', difficulty: 'medium' },
      { title: 'Go for a run or bike ride', description: 'Get your heart rate up with 30 minutes of cardio you enjoy.', difficulty: 'hard' },
      { title: 'Hit a full week of movement', description: 'Log some form of physical activity every day this week.', difficulty: 'epic' },
    ],
  },
  {
    keywords: ['creative', 'art', 'draw', 'paint', 'write', 'music', 'song', 'craft', 'design', 'story'],
    category: 'creativity',
    quests: [
      { title: 'Sketch for 10 minutes', description: 'Doodle or sketch anything that comes to mind, no pressure.', difficulty: 'easy' },
      { title: 'Write a page of anything', description: 'Free-write a page — a story, journal entry, or poem.', difficulty: 'medium' },
      { title: 'Finish a small creative project', description: 'Complete a self-contained creative piece from start to end.', difficulty: 'hard' },
      { title: 'Share your work', description: 'Show something you made to a friend or post it somewhere.', difficulty: 'medium' },
      { title: 'Learn a new creative technique', description: 'Watch a tutorial and practice a technique you have not tried before.', difficulty: 'epic' },
    ],
  },
  {
    keywords: ['organize', 'clean', 'tidy', 'declutter', 'room', 'desk', 'inbox', 'plan', 'schedule'],
    category: 'organization',
    quests: [
      { title: 'Clear your desk', description: 'Tidy your workspace so it is ready for focused work.', difficulty: 'easy' },
      { title: 'Organize one drawer or shelf', description: 'Pick a single small space and get it fully organized.', difficulty: 'easy' },
      { title: 'Plan tomorrow', description: 'Write out your top 3 priorities for tomorrow before bed.', difficulty: 'easy' },
      { title: 'Clean out your inbox', description: 'Archive, reply to, or delete everything sitting in your inbox.', difficulty: 'medium' },
      { title: 'Deep clean a room', description: 'Fully declutter and clean one room in your home.', difficulty: 'hard' },
    ],
  },
  {
    keywords: ['personal', 'habit', 'sleep', 'journal', 'mindful', 'meditate', 'gratitude', 'family', 'friend'],
    category: 'personal',
    quests: [
      { title: 'Write in a journal', description: 'Spend 5-10 minutes reflecting on your day in writing.', difficulty: 'easy' },
      { title: 'Reach out to someone', description: 'Send a message to check in on a friend or family member.', difficulty: 'easy' },
      { title: 'Practice mindfulness', description: 'Do a short guided meditation or quiet breathing exercise.', difficulty: 'medium' },
      { title: 'Get to bed on time', description: 'Set a wind-down routine and get to bed at a healthy hour tonight.', difficulty: 'medium' },
      { title: 'Unplug for an hour', description: 'Spend an hour away from screens doing something you enjoy.', difficulty: 'hard' },
    ],
  },
];

const GENERIC_TEMPLATE: TemplateSeed = {
  keywords: [],
  category: 'other',
  quests: [
    { title: 'Take the first small step', description: 'Break your goal down and complete just the first small action toward it.', difficulty: 'easy' },
    { title: 'Spend 20 focused minutes on it', description: 'Set a timer for 20 minutes and work on this without distractions.', difficulty: 'medium' },
    { title: 'Make real progress', description: 'Push this goal meaningfully forward — enough that you would notice the difference tomorrow.', difficulty: 'hard' },
  ],
};

function matchTemplates(input: string): TemplateSeed[] {
  const lower = input.toLowerCase();
  const matches = TEMPLATE_LIBRARY.filter((seed) => seed.keywords.some((keyword) => lower.includes(keyword)));
  return matches.length > 0 ? matches : [GENERIC_TEMPLATE];
}

/** Zero-configuration quest generator. Used whenever no AI provider is
 * configured, or when the AI provider call fails for any reason. */
export function generateFallbackQuests(input: string, count = 3): QuestPreset[] {
  const seeds = matchTemplates(input);
  const pool = seeds.flatMap((seed) => seed.quests.map((q) => ({ ...q, category: seed.category })));

  // Deterministic-ish variety: prefer a spread of difficulties.
  const byDifficulty: Record<Difficulty, typeof pool> = { easy: [], medium: [], hard: [], epic: [] };
  for (const item of pool) byDifficulty[item.difficulty].push(item);

  const ordered = [...byDifficulty.easy, ...byDifficulty.medium, ...byDifficulty.hard, ...byDifficulty.epic];
  const chosen = ordered.slice(0, Math.max(count, 1));

  return chosen.map((item) => ({
    title: item.title,
    description: item.description,
    difficulty: item.difficulty,
    category: item.category,
    xpReward: suggestedXpForDifficulty(item.difficulty),
  }));
}

export function categoryQuestSeeds(category: QuestCategory, count = 3): QuestPreset[] {
  const seed = TEMPLATE_LIBRARY.find((s) => s.category === category) ?? GENERIC_TEMPLATE;
  return seed.quests.slice(0, count).map((item) => ({
    title: item.title,
    description: item.description,
    difficulty: item.difficulty,
    category,
    xpReward: suggestedXpForDifficulty(item.difficulty),
  }));
}

export const ALL_CATEGORIES: QuestCategory[] = ['school', 'fitness', 'creativity', 'organization', 'personal', 'other'];
