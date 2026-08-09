import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Gamepad2, Layers, MapPinned, HelpCircle } from 'lucide-react';
import { MemoryQuest } from '@/components/minigames/MemoryQuest';
import { TreasureHunt } from '@/components/minigames/TreasureHunt';
import { QuickQuiz } from '@/components/minigames/QuickQuiz';

type Game = 'memory' | 'treasure' | 'quiz';

const GAMES: { id: Game; label: string; icon: typeof Layers; description: string }[] = [
  { id: 'memory', label: 'Memory Quest', icon: Layers, description: 'Match pairs of cards' },
  { id: 'treasure', label: 'Treasure Hunt', icon: MapPinned, description: 'Dig for virtual treasure' },
  { id: 'quiz', label: 'Quick Quiz', icon: HelpCircle, description: 'Answer for small XP' },
];

export default function MiniGames() {
  const navigate = useNavigate();
  const [active, setActive] = useState<Game>('memory');

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]">
          <ArrowLeft size={20} />
        </button>
        <h1 className="flex items-center gap-2 font-display text-xl font-bold text-[var(--color-text)]">
          <Gamepad2 size={20} /> Mini-Games
        </h1>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => setActive(game.id)}
            className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors ${
              active === game.id
                ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-text)]'
                : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]'
            }`}
          >
            <game.icon size={20} />
            <span className="text-xs font-semibold">{game.label}</span>
          </button>
        ))}
      </div>

      <p className="text-xs text-[var(--color-text-subtle)]">{GAMES.find((g) => g.id === active)?.description} — all rewards are virtual.</p>

      {active === 'memory' && <MemoryQuest />}
      {active === 'treasure' && <TreasureHunt />}
      {active === 'quiz' && <QuickQuiz />}
    </div>
  );
}
