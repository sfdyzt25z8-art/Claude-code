import { useMemo, useState } from 'react';
import { Cloud, Gem, Heart, Leaf, Moon, RotateCcw, Star, Sun } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useGameStore } from '@/store/useGameStore';

const SYMBOLS = [Gem, Star, Heart, Moon, Sun, Cloud, Leaf];

interface CardData {
  id: number;
  symbolIndex: number;
  matched: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function newBoard(pairCount = 6): CardData[] {
  const indices = shuffle(Array.from({ length: pairCount }, (_, i) => i));
  const pairs = [...indices, ...indices];
  return shuffle(pairs).map((symbolIndex, id) => ({ id, symbolIndex, matched: false }));
}

export function MemoryQuest() {
  const [board, setBoard] = useState<CardData[]>(() => newBoard());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const grantReward = useGameStore((s) => s.grantMiniGameReward);

  const allMatched = useMemo(() => board.every((c) => c.matched), [board]);

  function reset() {
    setBoard(newBoard());
    setFlipped([]);
    setMoves(0);
    setBusy(false);
    setClaimed(false);
  }

  function handleFlip(id: number) {
    if (busy || flipped.includes(id) || board[id].matched || flipped.length === 2) return;
    const next = [...flipped, id];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next;
      if (board[a].symbolIndex === board[b].symbolIndex) {
        setBoard((prev) => prev.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)));
        setFlipped([]);
      } else {
        setBusy(true);
        window.setTimeout(() => {
          setFlipped([]);
          setBusy(false);
        }, 700);
      }
    }
  }

  function handleClaim() {
    const bonus = moves <= 14 ? 10 : 0;
    grantReward(40, 20 + bonus, 'Memory Quest');
    setClaimed(true);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-[var(--color-text-muted)]">Moves: {moves}</p>
        <Button size="sm" variant="outline" onClick={reset}>
          <RotateCcw size={14} /> New Board
        </Button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {board.map((card) => {
          const isFlipped = card.matched || flipped.includes(card.id);
          const Icon = SYMBOLS[card.symbolIndex];
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleFlip(card.id)}
              className={`flex aspect-square items-center justify-center rounded-xl border text-lg transition-all ${
                isFlipped
                  ? card.matched
                    ? 'border-[var(--color-success)] bg-[var(--color-success-soft)]'
                    : 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-hover)]'
              }`}
            >
              {isFlipped && <Icon size={22} className={card.matched ? 'text-[var(--color-success)]' : 'text-[var(--color-primary)]'} />}
            </button>
          );
        })}
      </div>

      {allMatched && (
        <Card className="mt-4 flex flex-col items-center gap-2 p-4 text-center">
          <p className="font-semibold text-[var(--color-text)]">Solved in {moves} moves!</p>
          {claimed ? (
            <p className="text-sm text-[var(--color-text-muted)]">Reward claimed — nice work.</p>
          ) : (
            <Button size="sm" onClick={handleClaim}>
              Claim Reward
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}
