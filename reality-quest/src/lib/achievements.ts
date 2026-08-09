import type { AchievementConditionType, AchievementDefinition } from '@/types';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  { id: 'first-quest', name: 'First Quest', description: 'Complete your very first quest.', icon: 'Sparkle', conditionType: 'quests-completed', target: 1, coinReward: 20 },
  { id: 'quest-beginner', name: 'Quest Beginner', description: 'Complete 5 quests.', icon: 'Swords', conditionType: 'quests-completed', target: 5, coinReward: 30 },
  { id: 'quest-10', name: '10 Quests', description: 'Complete 10 quests.', icon: 'ScrollText', conditionType: 'quests-completed', target: 10, coinReward: 50 },
  { id: 'quest-50', name: '50 Quests', description: 'Complete 50 quests.', icon: 'Trophy', conditionType: 'quests-completed', target: 50, coinReward: 150 },
  { id: 'level-5', name: 'Level 5', description: 'Reach character level 5.', icon: 'Star', conditionType: 'level-reached', target: 5, coinReward: 50 },
  { id: 'level-10', name: 'Level 10', description: 'Reach character level 10.', icon: 'Crown', conditionType: 'level-reached', target: 10, coinReward: 100 },
  { id: 'streak-7', name: '7-Day Streak', description: 'Complete a quest 7 days in a row.', icon: 'Flame', conditionType: 'streak-current', target: 7, coinReward: 60 },
  { id: 'streak-30', name: '30-Day Streak', description: 'Complete a quest 30 days in a row.', icon: 'FlameKindling', conditionType: 'streak-current', target: 30, coinReward: 200 },
  { id: 'explorer', name: 'Explorer', description: 'Unlock 3 areas on the Adventure Map.', icon: 'Compass', conditionType: 'areas-unlocked', target: 3, coinReward: 75 },
  { id: 'master-adventurer', name: 'Master Adventurer', description: 'Unlock every area on the Adventure Map.', icon: 'Gem', conditionType: 'all-areas-unlocked', target: 6, coinReward: 250 },
];

export interface AchievementProgressInput {
  totalQuestsCompleted: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  areasUnlocked: number;
  totalAreas: number;
}

export function achievementValue(conditionType: AchievementConditionType, input: AchievementProgressInput): number {
  switch (conditionType) {
    case 'quests-completed':
      return input.totalQuestsCompleted;
    case 'level-reached':
      return input.level;
    case 'streak-current':
      return input.currentStreak;
    case 'streak-longest':
      return input.longestStreak;
    case 'areas-unlocked':
      return input.areasUnlocked;
    case 'all-areas-unlocked':
      return input.areasUnlocked >= input.totalAreas ? input.totalAreas : 0;
    default:
      return 0;
  }
}

export function checkNewlyUnlockedAchievements(
  input: AchievementProgressInput,
  alreadyUnlockedIds: Set<string>,
): AchievementDefinition[] {
  return ACHIEVEMENTS.filter((def) => {
    if (alreadyUnlockedIds.has(def.id)) return false;
    return achievementValue(def.conditionType, input) >= def.target;
  });
}
