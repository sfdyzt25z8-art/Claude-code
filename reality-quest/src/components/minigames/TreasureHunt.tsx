import { useState } from 'react';
import { Coins, Gem, MapPin, RotateCcw, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useGameStore } from '@/store/useGameStore';

const MAX_DIGS = 3;
const REWARD_TABLE = [
  { xp: 10, coins: 15 },
  { xp: 15, coins: 10 },
  { xp: 20, coins: 5 },
  { xp: 5, coins: 25 },
];

interface Spot {
  id: number;
  revealed: boolean;
  reward: { xp: number; coins: number } | null;
}

function newSpots(): Spot[] {
  return Array.from({ length: 9 }, (_, id) => ({ id, revealed: false, reward: null }));
}

export function TreasureHunt() {
  const [spots, setSpots] = useState<Spot[]>(newSpots());
  const [digsLeft, setDigsLeft] = useState(MAX_DIGS);
  const grantReward = useGameStore((s) => s.grantMiniGameReward);

  function dig(id: number) {
    if (digsLeft <= 0 || spots[id].revealed) return;
    const reward = REWARD_TABLE[Math.floor(Math.random() * REWARD_TABLE.length)];
    setSpots((prev) => prev.map((s) => (s.id === id ? { ...s, revealed: true, reward } : s)));
    setDigsLeft((d) => d - 1);
    grantReward(reward.xp, reward.coins, 'Treasure Hunt');
  }

  function reset() {
    setSpots(newSpots());
    setDigsLeft(MAX_DIGS);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-[var(--color-text-muted)]">Digs left: {digsLeft}</p>
        <Button size="sm" variant="outline" onClick={reset}>
          <RotateCcw size={14} /> New Map
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {spots.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => dig(spot.id)}
            disabled={digsLeft <= 0 || spot.revealed}
            className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-all disabled:cursor-not-allowed ${
              spot.revealed
                ? 'border-[var(--color-gold)]/50 bg-[var(--color-gold-soft)] text-[var(--color-gold)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface-hover)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)]/50'
            }`}
          >
            {spot.revealed ? (
              <>
                <Gem size={20} />
                <span>+{spot.reward?.xp} XP</span>
                <span>+{spot.reward?.coins}c</span>
              </>
            ) : (
              <MapPin size={20} />
            )}
          </button>
        ))}
      </div>
      {digsLeft <= 0 && (
        <Card className="mt-4 flex items-center gap-2 p-4 text-sm text-[var(--color-text-muted)]">
          <Sparkles size={16} className="shrink-0 text-[var(--color-accent)]" /> You've found all the treasure here. Start a new map to dig again.
        </Card>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--color-text-subtle)]">
        <Coins size={12} /> Every spot holds a small reward — no risk, just virtual treasure.
      </p>
    </div>
  );
}
