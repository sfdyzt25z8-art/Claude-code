import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ACHIEVEMENTS, achievementValue } from '@/lib/achievements';
import { getIcon } from '@/lib/iconRegistry';
import { useGameStore } from '@/store/useGameStore';
import { getLevelProgress } from '@/lib/leveling';
import { MAP_AREAS } from '@/lib/mapData';

export function AchievementsPanel() {
  const totalQuestsCompleted = useGameStore((s) => s.totalQuestsCompleted);
  const xp = useGameStore((s) => s.xp);
  const streak = useGameStore((s) => s.streak);
  const unlockedAreaIds = useGameStore((s) => s.unlockedAreaIds);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const unlockedIds = new Set(unlockedAchievements.map((a) => a.id));

  const level = getLevelProgress(xp).level;
  const input = {
    totalQuestsCompleted,
    level,
    currentStreak: streak.current,
    longestStreak: streak.longest,
    areasUnlocked: unlockedAreaIds.length,
    totalAreas: MAP_AREAS.length,
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {ACHIEVEMENTS.map((achievement) => {
        const unlocked = unlockedIds.has(achievement.id);
        const Icon = getIcon(achievement.icon);
        const value = achievementValue(achievement.conditionType, input);
        const progress = Math.min(100, Math.round((value / achievement.target) * 100));

        return (
          <Card key={achievement.id} className={`flex flex-col items-center gap-2 p-4 text-center ${!unlocked ? 'opacity-70' : ''}`}>
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full ${
                unlocked ? 'bg-hero-gradient text-white' : 'bg-[var(--color-surface-hover)] text-[var(--color-text-subtle)]'
              }`}
            >
              {unlocked ? <Icon size={22} /> : <Lock size={18} />}
            </div>
            <p className="text-sm font-semibold text-[var(--color-text)]">{achievement.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{achievement.description}</p>
            {!unlocked && (
              <p className="text-[10px] font-medium text-[var(--color-text-subtle)]">
                {Math.min(value, achievement.target)} / {achievement.target} ({progress}%)
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
