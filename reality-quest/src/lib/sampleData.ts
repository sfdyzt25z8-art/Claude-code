import type { Quest } from '@/types';
import { createId } from '@/lib/id';
import { suggestedXpForDifficulty, coinsForDifficulty } from '@/lib/leveling';
import { addDaysISO, todayISODate } from '@/lib/date';

/** Starter quests so a fresh guest/demo profile does not land on an empty
 * dashboard. Clearly removable via Profile -> Settings -> Reset Data. */
export function createSampleQuests(): Quest[] {
  const now = new Date().toISOString();
  const today = todayISODate();

  const make = (
    title: string,
    description: string,
    difficulty: Quest['difficulty'],
    category: Quest['category'],
    deadline?: string,
  ): Quest => ({
    id: createId(),
    title,
    description,
    difficulty,
    category,
    xpReward: suggestedXpForDifficulty(difficulty),
    coinReward: coinsForDifficulty(difficulty),
    deadline,
    status: 'active',
    createdAt: now,
    source: 'sample',
  });

  return [
    make('Review chapter 3', 'Read back over chapter 3 and jot down the key points.', 'easy', 'school', today),
    make('Take a 10-minute walk', 'Step outside for a short walk to clear your head.', 'easy', 'fitness', today),
    make('Tidy your desk', 'Clear off your workspace so it is ready for focused work.', 'easy', 'organization', today),
    make('Sketch something new', 'Spend 15 minutes sketching anything that inspires you.', 'medium', 'creativity', addDaysISO(today, 2)),
    make('Plan your week', 'Write out your top priorities for the week ahead.', 'medium', 'personal', addDaysISO(today, 1)),
  ];
}
