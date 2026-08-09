import { useState } from 'react';
import { Coins, Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { CharacterCustomizer } from '@/components/character/CharacterCustomizer';
import { ShopGrid } from '@/components/shop/ShopGrid';
import { useGameStore } from '@/store/useGameStore';
import { MAP_AREAS } from '@/lib/mapData';
import { getIcon } from '@/lib/iconRegistry';

type Tab = 'character' | 'items' | 'shop';

export default function Inventory() {
  const [tab, setTab] = useState<Tab>('character');
  const character = useGameStore((s) => s.character);
  const coins = useGameStore((s) => s.coins);
  const unlockedAreaIds = useGameStore((s) => s.unlockedAreaIds);
  const unlockedSet = new Set(unlockedAreaIds);

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-[var(--color-text)]">Inventory</h1>
        <div className="flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5">
          <Coins size={15} className="text-[var(--color-gold)]" />
          <span className="text-sm font-semibold text-[var(--color-text)]">{coins}</span>
        </div>
      </div>

      <div className="flex rounded-xl bg-[var(--color-surface-hover)] p-1">
        {(['character', 'items', 'shop'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition-colors ${
              tab === t ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow' : 'text-[var(--color-text-muted)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'character' && (
        <div>
          <Card className="mb-4 flex justify-center p-6">
            <CharacterAvatar character={character} size={150} floating />
          </Card>
          <CharacterCustomizer />
        </div>
      )}

      {tab === 'items' && (
        <div>
          <p className="mb-3 text-sm font-semibold text-[var(--color-text)]">Collectibles from your travels</p>
          <div className="flex flex-col gap-3">
            {MAP_AREAS.map((area) => {
              const unlocked = unlockedSet.has(area.id);
              return (
                <Card key={area.id} className="p-3.5">
                  <p className="mb-2 text-xs font-semibold text-[var(--color-text-subtle)]">{area.name}</p>
                  <div className="flex flex-wrap gap-2">
                    {area.collectibles.map((c) => {
                      const CIcon = getIcon(c.icon);
                      return (
                        <div
                          key={c.id}
                          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                            unlocked ? 'bg-[var(--color-gold-soft)] text-[var(--color-gold)]' : 'bg-[var(--color-surface-hover)] text-[var(--color-text-subtle)]'
                          }`}
                        >
                          {unlocked ? <CIcon size={13} /> : <Lock size={12} />} {c.name}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'shop' && <ShopGrid />}
    </div>
  );
}
