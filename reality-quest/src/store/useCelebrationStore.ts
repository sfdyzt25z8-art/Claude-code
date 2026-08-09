import { create } from 'zustand';
import type { AchievementDefinition, MapArea, Quest } from '@/types';

export type CelebrationEvent =
  | { type: 'quest-complete'; quest: Quest; xp: number; coins: number }
  | { type: 'level-up'; newLevel: number; bonusCoins: number }
  | { type: 'achievement'; achievement: AchievementDefinition }
  | { type: 'area-unlocked'; area: MapArea };

interface CelebrationState {
  queue: CelebrationEvent[];
  push: (event: CelebrationEvent) => void;
  pushMany: (events: CelebrationEvent[]) => void;
  dismissCurrent: () => void;
}

export const useCelebrationStore = create<CelebrationState>((set) => ({
  queue: [],
  push: (event) => set((state) => ({ queue: [...state.queue, event] })),
  pushMany: (events) => set((state) => ({ queue: [...state.queue, ...events] })),
  dismissCurrent: () => set((state) => ({ queue: state.queue.slice(1) })),
}));
