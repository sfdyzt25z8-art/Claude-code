import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { AreaDetailModal } from '@/components/map/AreaDetailModal';
import { useGameStore } from '@/store/useGameStore';
import { MAP_AREAS } from '@/lib/mapData';
import { getIcon } from '@/lib/iconRegistry';
import type { MapArea } from '@/types';

export default function Map() {
  const xp = useGameStore((s) => s.xp);
  const unlockedAreaIds = useGameStore((s) => s.unlockedAreaIds);
  const [selected, setSelected] = useState<MapArea | null>(null);

  const unlockedSet = new Set(unlockedAreaIds);
  const areas = [...MAP_AREAS].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div>
        <h1 className="font-display text-xl font-bold text-[var(--color-text)]">Adventure Map</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          Earn XP by completing quests to unlock new areas and uncover their stories.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {areas.map((area, index) => {
          const unlocked = unlockedSet.has(area.id);
          const Icon = getIcon(area.theme.icon);
          const progressToUnlock = unlocked ? 100 : Math.min(100, Math.round((xp / Math.max(area.xpRequired, 1)) * 100));
          const prevUnlocked = index === 0 || unlockedSet.has(areas[index - 1].id);

          return (
            <Card
              key={area.id}
              hoverable
              className={`cursor-pointer overflow-hidden p-0 ${!unlocked ? 'opacity-80' : ''}`}
              onClick={() => setSelected(area)}
            >
              <div className="flex items-center gap-4 p-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white"
                  style={{ backgroundColor: unlocked ? area.theme.accent : '#4b5563' }}
                >
                  {unlocked ? <Icon size={26} /> : <Lock size={22} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-[var(--color-text)]">{area.name}</p>
                    {!unlocked && (
                      <span className="rounded-full bg-[var(--color-surface-hover)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-text-subtle)]">
                        {area.xpRequired} XP
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-text-muted)]">
                    {unlocked ? area.lore : prevUnlocked ? 'Keep earning XP to unlock this area.' : 'Unlock the previous area first.'}
                  </p>
                  {!unlocked && (
                    <div className="mt-2">
                      <ProgressBar value={progressToUnlock} height={6} />
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <AreaDetailModal area={selected} unlocked={selected ? unlockedSet.has(selected.id) : false} currentXp={xp} onClose={() => setSelected(null)} />
    </div>
  );
}
