import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppNotification,
  CharacterCustomization,
  Friend,
  NotificationType,
  Quest,
  QuestCategory,
  StreakState,
  UnlockedAchievement,
} from '@/types';
import { createId } from '@/lib/id';
import { addDaysISO, todayISODate } from '@/lib/date';
import { zustandStorageAdapter } from '@/lib/storage';
import { getLevelProgress, LEVEL_UP_BONUS_COINS } from '@/lib/leveling';
import { ACHIEVEMENTS, checkNewlyUnlockedAchievements } from '@/lib/achievements';
import { MAP_AREAS, getUnlockedAreas } from '@/lib/mapData';
import { COSMETIC_CATALOG, DEFAULT_CHARACTER } from '@/lib/characterOptions';
import { createSampleQuests } from '@/lib/sampleData';
import { useCelebrationStore } from '@/store/useCelebrationStore';
import type { CelebrationEvent } from '@/store/useCelebrationStore';

const STORAGE_KEY = 'reality-quest-store';

interface RewardResult {
  xpGained: number;
  coinsGained: number;
  leveledUp: boolean;
  newLevel: number;
  newlyUnlockedAreaIds: string[];
  newlyUnlockedAchievementIds: string[];
}

interface GameState {
  // Profile
  username: string;
  createdAt: string;
  xp: number;
  coins: number;
  totalXpEarned: number;
  totalCoinsEarned: number;
  totalQuestsCompleted: number;
  favoriteCategories: QuestCategory[];
  onboarded: boolean;
  isGuest: boolean;

  // Game data
  quests: Quest[];
  character: CharacterCustomization;
  ownedCosmeticIds: string[];
  unlockedAchievements: UnlockedAchievement[];
  unlockedAreaIds: string[];
  streak: StreakState;
  notifications: AppNotification[];
  friends: Friend[];
  notifiedAffordableItemIds: string[];
  lastDailyNotificationDate: string | null;
  hasSeededSampleData: boolean;

  // Derived-ish helpers exposed as actions
  level: () => number;

  // Onboarding / profile
  completeOnboarding: (input: { username: string; favoriteCategories: QuestCategory[]; isGuest: boolean }) => void;
  resetAllData: () => void;

  // Quests
  addQuest: (input: {
    title: string;
    description: string;
    difficulty: Quest['difficulty'];
    category: QuestCategory;
    xpReward: number;
    deadline?: string;
    source?: Quest['source'];
  }) => Quest;
  addQuests: (
    inputs: {
      title: string;
      description: string;
      difficulty: Quest['difficulty'];
      category: QuestCategory;
      xpReward: number;
      deadline?: string;
      source?: Quest['source'];
    }[],
  ) => Quest[];
  completeQuest: (id: string) => RewardResult | null;
  deleteQuest: (id: string) => void;

  // Character / inventory / shop
  equipCosmetic: (slot: keyof CharacterCustomization, value: string) => void;
  setCharacterColor: (field: 'hairColor' | 'outfitColor', value: string) => void;
  buyCosmetic: (itemId: string) => { ok: boolean; reason?: string };

  // Mini-games / generic rewards
  grantMiniGameReward: (xp: number, coins: number, label: string) => RewardResult;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  ensureDailyQuestsNotification: () => void;

  // Friends (local mock social layer)
  addFriend: (username: string) => { ok: boolean; reason?: string };
  removeFriend: (id: string) => void;
}

const defaultStreak: StreakState = { current: 0, longest: 0, lastCompletedDate: null, freezeAvailable: true };

function pushNotification(
  notifications: AppNotification[],
  type: NotificationType,
  title: string,
  message: string,
): AppNotification[] {
  const entry: AppNotification = { id: createId(), type, title, message, createdAt: new Date().toISOString(), read: false };
  return [entry, ...notifications].slice(0, 50);
}

function defaultOwnedIds(): string[] {
  return COSMETIC_CATALOG.filter((item) => item.unlockedBy === 'default').map((item) => item.id);
}

export const useGameStore = create<GameState>()(
  persist<GameState>(
    (set, get) => ({
      username: '',
      createdAt: new Date().toISOString(),
      xp: 0,
      coins: 25,
      totalXpEarned: 0,
      totalCoinsEarned: 25,
      totalQuestsCompleted: 0,
      favoriteCategories: [],
      onboarded: false,
      isGuest: true,

      quests: [],
      character: { ...DEFAULT_CHARACTER },
      ownedCosmeticIds: defaultOwnedIds(),
      unlockedAchievements: [],
      unlockedAreaIds: ['starter-village'],
      streak: { ...defaultStreak },
      notifications: [],
      friends: [],
      notifiedAffordableItemIds: [],
      lastDailyNotificationDate: null,
      hasSeededSampleData: false,

      level: () => getLevelProgress(get().xp).level,

      completeOnboarding: ({ username, favoriteCategories, isGuest }) => {
        const trimmed = username.trim().slice(0, 24) || 'Adventurer';
        set((state) => ({
          username: trimmed,
          favoriteCategories,
          isGuest,
          onboarded: true,
          notifications: pushNotification(
            state.notifications,
            'system',
            'Welcome to Reality Quest!',
            `Your adventure begins now, ${trimmed}. Complete your first quests to start earning XP and coins.`,
          ),
        }));
      },

      resetAllData: () => {
        set({
          username: '',
          createdAt: new Date().toISOString(),
          xp: 0,
          coins: 25,
          totalXpEarned: 0,
          totalCoinsEarned: 25,
          totalQuestsCompleted: 0,
          favoriteCategories: [],
          onboarded: false,
          isGuest: true,
          quests: [],
          character: { ...DEFAULT_CHARACTER },
          ownedCosmeticIds: defaultOwnedIds(),
          unlockedAchievements: [],
          unlockedAreaIds: ['starter-village'],
          streak: { ...defaultStreak },
          notifications: [],
          friends: [],
          notifiedAffordableItemIds: [],
          lastDailyNotificationDate: null,
          hasSeededSampleData: false,
        });
      },

      addQuest: (input) => {
        const quest: Quest = {
          id: createId(),
          title: input.title.trim().slice(0, 100),
          description: input.description.trim().slice(0, 500),
          difficulty: input.difficulty,
          category: input.category,
          xpReward: Math.max(1, Math.min(1000, Math.round(input.xpReward))),
          coinReward: coinsFromDifficulty(input.difficulty),
          deadline: input.deadline,
          status: 'active',
          createdAt: new Date().toISOString(),
          source: input.source ?? 'manual',
        };
        set((state) => ({ quests: [quest, ...state.quests] }));
        return quest;
      },

      addQuests: (inputs) => inputs.map((input) => get().addQuest(input)),

      completeQuest: (id) => {
        const quest = get().quests.find((q) => q.id === id);
        if (!quest || quest.status === 'completed') return null; // guards against duplicate rewards

        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === id ? { ...q, status: 'completed', completedAt: new Date().toISOString() } : q,
          ),
          totalQuestsCompleted: state.totalQuestsCompleted + 1,
        }));

        updateStreakOnCompletion();

        const result = grantRewards(quest.xpReward, quest.coinReward);

        useCelebrationStore.getState().push({ type: 'quest-complete', quest, xp: result.xpGained, coins: result.coinsGained });
        pushFollowupCelebrations(result);

        return result;
      },

      deleteQuest: (id) => {
        set((state) => ({ quests: state.quests.filter((q) => q.id !== id) }));
      },

      equipCosmetic: (slot, value) => {
        set((state) => ({ character: { ...state.character, [slot]: value } as CharacterCustomization }));
      },

      setCharacterColor: (field, value) => {
        set((state) => ({ character: { ...state.character, [field]: value } }));
      },

      buyCosmetic: (itemId) => {
        const item = COSMETIC_CATALOG.find((i) => i.id === itemId);
        if (!item) return { ok: false, reason: 'Item not found.' };
        if (item.unlockedBy !== 'coins') return { ok: false, reason: 'This item cannot be purchased with coins.' };
        const state = get();
        if (state.ownedCosmeticIds.includes(itemId)) return { ok: false, reason: 'You already own this item.' };
        if (state.coins < item.cost) return { ok: false, reason: 'Not enough coins.' };

        set((s) => ({
          coins: s.coins - item.cost,
          ownedCosmeticIds: [...s.ownedCosmeticIds, itemId],
          notifications: pushNotification(s.notifications, 'shop-item', 'New item equipped!', `You picked up ${item.name} from the shop.`),
        }));
        return { ok: true };
      },

      grantMiniGameReward: (xp, coins, label) => {
        const result = grantRewards(xp, coins);
        set((state) => ({
          notifications: pushNotification(state.notifications, 'system', 'Mini-game reward', `${label}: +${xp} XP, +${coins} coins.`),
        }));
        pushFollowupCelebrations(result);
        return result;
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) }));
      },

      ensureDailyQuestsNotification: () => {
        const today = todayISODate();
        const state = get();
        if (!state.onboarded) return;
        if (state.lastDailyNotificationDate === today) return;
        const activeToday = state.quests.some((q) => q.status === 'active');
        set((s) => ({
          lastDailyNotificationDate: today,
          notifications: pushNotification(
            s.notifications,
            'daily-quests',
            'Your daily quests are ready!',
            activeToday
              ? 'You have active quests waiting — complete one to keep your streak alive.'
              : 'Create a new quest or ask Quest Master for ideas to keep your streak alive.',
          ),
        }));
      },

      addFriend: (username) => {
        const trimmed = username.trim().slice(0, 24);
        if (!trimmed) return { ok: false, reason: 'Enter a username.' };
        const state = get();
        if (state.friends.some((f) => f.username.toLowerCase() === trimmed.toLowerCase())) {
          return { ok: false, reason: 'You are already friends with this adventurer.' };
        }
        const mockLevel = 1 + Math.floor(Math.random() * 12);
        const mockXp = mockLevel * 350 + Math.floor(Math.random() * 300);
        const friend: Friend = { id: createId(), username: trimmed, level: mockLevel, xp: mockXp, isMock: true };
        set((s) => ({ friends: [...s.friends, friend] }));
        return { ok: true };
      },

      removeFriend: (id) => {
        set((state) => ({ friends: state.friends.filter((f) => f.id !== id) }));
      },
    }),
    {
      name: STORAGE_KEY,
      storage: {
        getItem: (name) => {
          const raw = zustandStorageAdapter.getItem(name);
          if (!raw) return null;
          try {
            return JSON.parse(raw);
          } catch (error) {
            console.warn('[store] Corrupted persisted state, starting fresh.', error);
            return null;
          }
        },
        setItem: (name, value) => zustandStorageAdapter.setItem(name, JSON.stringify(value)),
        removeItem: (name) => zustandStorageAdapter.removeItem(name),
      },
      version: 1,
    },
  ),
);

function coinsFromDifficulty(difficulty: Quest['difficulty']): number {
  const map: Record<Quest['difficulty'], number> = { easy: 10, medium: 25, hard: 50, epic: 100 };
  return map[difficulty];
}

function updateStreakOnCompletion(): void {
  const today = todayISODate();
  const state = useGameStore.getState();
  const { lastCompletedDate, current, longest } = state.streak;

  if (lastCompletedDate === today) return; // already counted today

  const yesterday = addDaysISO(today, -1);
  const nextCurrent = lastCompletedDate === yesterday ? current + 1 : 1;
  const nextLongest = Math.max(longest, nextCurrent);

  useGameStore.setState({
    streak: { current: nextCurrent, longest: nextLongest, lastCompletedDate: today, freezeAvailable: true },
  });
}

/** Shared XP/coin/level/achievement/area-unlock pipeline used by both quest
 * completion and mini-game rewards, so the rules only live in one place. */
function grantRewards(xp: number, coins: number): RewardResult {
  const before = useGameStore.getState();
  const beforeLevel = getLevelProgress(before.xp).level;
  const beforeAreaIds = new Set(before.unlockedAreaIds);

  const newXp = before.xp + xp;
  const newCoinsRaw = before.coins + coins;
  const afterLevel = getLevelProgress(newXp).level;
  const leveledUp = afterLevel > beforeLevel;
  const bonusCoins = leveledUp ? LEVEL_UP_BONUS_COINS * (afterLevel - beforeLevel) : 0;
  const newCoins = newCoinsRaw + bonusCoins;

  const unlockedAreas = getUnlockedAreas(newXp);
  const newlyUnlockedAreaIds = unlockedAreas.map((a) => a.id).filter((id) => !beforeAreaIds.has(id));
  const allUnlockedAreaIds = Array.from(new Set([...before.unlockedAreaIds, ...newlyUnlockedAreaIds]));

  const existingAchievementIds = new Set(before.unlockedAchievements.map((a) => a.id));
  const newlyUnlocked = checkNewlyUnlockedAchievements(
    {
      totalQuestsCompleted: before.totalQuestsCompleted,
      level: afterLevel,
      currentStreak: before.streak.current,
      longestStreak: before.streak.longest,
      areasUnlocked: allUnlockedAreaIds.length,
      totalAreas: MAP_AREAS.length,
    },
    existingAchievementIds,
  );
  const achievementCoins = newlyUnlocked.reduce((sum, a) => sum + a.coinReward, 0);
  const finalCoins = newCoins + achievementCoins;

  let notifications = before.notifications;
  if (leveledUp) {
    notifications = pushNotification(
      notifications,
      'level-up',
      `Level ${afterLevel} reached!`,
      `You leveled up and earned a ${bonusCoins} coin bonus.`,
    );
  }
  for (const areaId of newlyUnlockedAreaIds) {
    const area = MAP_AREAS.find((a) => a.id === areaId);
    if (area) {
      notifications = pushNotification(notifications, 'area-unlocked', `You unlocked ${area.name}!`, area.lore.slice(0, 100));
    }
  }
  for (const achievement of newlyUnlocked) {
    notifications = pushNotification(
      notifications,
      'achievement-unlocked',
      'Achievement unlocked!',
      `${achievement.name} — ${achievement.description}`,
    );
  }

  const affordableNow = COSMETIC_CATALOG.filter(
    (item) =>
      item.unlockedBy === 'coins' &&
      item.cost <= finalCoins &&
      !before.ownedCosmeticIds.includes(item.id) &&
      !before.notifiedAffordableItemIds.includes(item.id),
  );
  let notifiedAffordableItemIds = before.notifiedAffordableItemIds;
  if (affordableNow.length > 0) {
    notifications = pushNotification(
      notifications,
      'shop-item',
      'New cosmetic available!',
      `You can now afford ${affordableNow[0].name}${affordableNow.length > 1 ? ` and ${affordableNow.length - 1} more item(s)` : ''} in the shop.`,
    );
    notifiedAffordableItemIds = [...notifiedAffordableItemIds, ...affordableNow.map((i) => i.id)];
  }

  useGameStore.setState({
    xp: newXp,
    coins: finalCoins,
    totalXpEarned: before.totalXpEarned + xp,
    totalCoinsEarned: before.totalCoinsEarned + coins + bonusCoins + achievementCoins,
    unlockedAreaIds: allUnlockedAreaIds,
    unlockedAchievements: [
      ...before.unlockedAchievements,
      ...newlyUnlocked.map((a) => ({ id: a.id, unlockedAt: new Date().toISOString() })),
    ],
    notifications,
    notifiedAffordableItemIds,
  });

  return {
    xpGained: xp,
    coinsGained: coins + bonusCoins + achievementCoins,
    leveledUp,
    newLevel: afterLevel,
    newlyUnlockedAreaIds,
    newlyUnlockedAchievementIds: newlyUnlocked.map((a) => a.id),
  };
}

function pushFollowupCelebrations(result: RewardResult): void {
  const events: CelebrationEvent[] = [];
  if (result.leveledUp) {
    events.push({ type: 'level-up', newLevel: result.newLevel, bonusCoins: LEVEL_UP_BONUS_COINS });
  }
  for (const areaId of result.newlyUnlockedAreaIds) {
    const area = MAP_AREAS.find((a) => a.id === areaId);
    if (area) events.push({ type: 'area-unlocked', area });
  }
  for (const achievementId of result.newlyUnlockedAchievementIds) {
    const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);
    if (achievement) events.push({ type: 'achievement', achievement });
  }
  if (events.length > 0) useCelebrationStore.getState().pushMany(events);
}

export function seedSampleQuestsIfNeeded(): void {
  const state = useGameStore.getState();
  if (state.hasSeededSampleData || state.quests.length > 0) return;
  useGameStore.setState({ quests: createSampleQuests(), hasSeededSampleData: true });
}
