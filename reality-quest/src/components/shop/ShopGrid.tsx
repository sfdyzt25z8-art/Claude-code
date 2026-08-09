import { Check, Coins, Lock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { COSMETIC_CATALOG } from '@/lib/characterOptions';
import { useGameStore } from '@/store/useGameStore';
import { toast } from '@/store/useToastStore';

const SLOT_LABELS: Record<string, string> = {
  hairStyle: 'Hair',
  outfit: 'Outfit',
  shoes: 'Shoes',
  accessory: 'Accessory',
  backpack: 'Backpack',
};

const RARITY_TONE = {
  common: 'default',
  rare: 'accent',
  epic: 'primary',
  legendary: 'gold',
} as const;

export function ShopGrid() {
  const coins = useGameStore((s) => s.coins);
  const ownedCosmeticIds = useGameStore((s) => s.ownedCosmeticIds);
  const buyCosmetic = useGameStore((s) => s.buyCosmetic);
  const ownedSet = new Set(ownedCosmeticIds);

  const shopItems = COSMETIC_CATALOG.filter((item) => item.unlockedBy === 'coins');

  function handleBuy(id: string) {
    const result = buyCosmetic(id);
    if (result.ok) toast('Item purchased! Equip it from your Inventory.', 'success');
    else toast(result.reason ?? 'Could not purchase item.', 'error');
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-card-gradient p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-text-subtle)]">Your balance</p>
          <p className="flex items-center gap-1.5 text-lg font-bold text-[var(--color-gold)]">
            <Coins size={18} /> {coins}
          </p>
        </div>
        <p className="max-w-[55%] text-right text-xs text-[var(--color-text-muted)]">
          Spend coins earned from quests on cosmetics. No real money involved.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {shopItems.map((item) => {
          const owned = ownedSet.has(item.id);
          return (
            <Card key={item.id} className="flex flex-col gap-2 p-3.5">
              <div className="flex items-start justify-between">
                <Badge tone={RARITY_TONE[item.rarity]}>{item.rarity}</Badge>
                <span className="text-[10px] font-medium text-[var(--color-text-subtle)]">{SLOT_LABELS[item.slot]}</span>
              </div>
              <p className="text-sm font-semibold text-[var(--color-text)]">{item.name}</p>
              <p className="line-clamp-2 text-xs text-[var(--color-text-muted)]">{item.description}</p>
              {owned ? (
                <Button size="sm" variant="secondary" disabled className="mt-1">
                  <Check size={14} /> Owned
                </Button>
              ) : (
                <Button size="sm" variant="gold" className="mt-1" onClick={() => handleBuy(item.id)} disabled={coins < item.cost}>
                  <Coins size={14} /> {item.cost}
                </Button>
              )}
            </Card>
          );
        })}
      </div>

      <div className="mt-6">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-subtle)]">
          <Lock size={12} /> Achievement-only items
        </p>
        <div className="grid grid-cols-2 gap-3">
          {COSMETIC_CATALOG.filter((item) => item.unlockedBy === 'achievement').map((item) => (
            <Card key={item.id} className="flex flex-col gap-2 p-3.5 opacity-80">
              <Badge tone={RARITY_TONE[item.rarity]}>{item.rarity}</Badge>
              <p className="text-sm font-semibold text-[var(--color-text)]">{item.name}</p>
              <p className="line-clamp-2 text-xs text-[var(--color-text-muted)]">{item.description}</p>
              <p className="text-[10px] font-medium text-[var(--color-text-subtle)]">Earned via achievement</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
