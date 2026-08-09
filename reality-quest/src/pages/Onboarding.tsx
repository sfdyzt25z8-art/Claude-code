import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Sparkles, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/FormControls';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { CharacterCustomizer } from '@/components/character/CharacterCustomizer';
import { useGameStore } from '@/store/useGameStore';
import { useAuthStore } from '@/store/useAuthStore';
import { ALL_CATEGORIES, categoryQuestSeeds, generateFallbackQuests } from '@/lib/questTemplates';
import { categoryLabel } from '@/components/ui/Badge';
import type { QuestCategory } from '@/types';

type Step = 'intro' | 'username' | 'character' | 'preferences' | 'ready';

const STEPS: Step[] = ['intro', 'username', 'character', 'preferences', 'ready'];

export default function Onboarding() {
  const navigate = useNavigate();
  const authUser = useAuthStore((s) => s.currentUser);
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);
  const addQuests = useGameStore((s) => s.addQuests);
  const character = useGameStore((s) => s.character);

  const [step, setStep] = useState<Step>('intro');
  const [username, setUsername] = useState(authUser?.username && authUser.username !== 'Guest' ? authUser.username : '');
  const [selectedCategories, setSelectedCategories] = useState<QuestCategory[]>([]);

  const stepIndex = STEPS.indexOf(step);

  function goNext() {
    const next = STEPS[Math.min(stepIndex + 1, STEPS.length - 1)];
    setStep(next);
  }

  function toggleCategory(category: QuestCategory) {
    setSelectedCategories((prev) => (prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]));
  }

  function finish() {
    completeOnboarding({
      username: username.trim() || 'Adventurer',
      favoriteCategories: selectedCategories,
      isGuest: authUser?.isGuest ?? true,
    });

    const presets =
      selectedCategories.length > 0
        ? selectedCategories.slice(0, 3).flatMap((category) => categoryQuestSeeds(category, 1))
        : generateFallbackQuests('build a healthy daily routine', 3);

    addQuests(
      presets.slice(0, 3).map((preset) => ({
        title: preset.title,
        description: preset.description,
        difficulty: preset.difficulty,
        category: preset.category,
        xpReward: preset.xpReward,
        source: 'onboarding' as const,
      })),
    );

    navigate('/', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-bg)] px-6 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center gap-1.5">
          {STEPS.map((s) => (
            <div
              key={s}
              className={`h-1.5 w-8 rounded-full transition-colors ${
                STEPS.indexOf(s) <= stepIndex ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-surface-hover)]'
              }`}
            />
          ))}
        </div>

        {step === 'intro' && (
          <Card className="animate-scale-in p-8 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 animate-float items-center justify-center rounded-3xl bg-hero-gradient text-white shadow-lg shadow-purple-900/40">
              <Sparkles size={36} />
            </div>
            <h1 className="font-display text-2xl font-bold text-glow text-[var(--color-text)]">Reality Quest</h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
              Turn your real-life goals into an adventure. Create quests out of everyday tasks — school, fitness,
              creativity, and more — and earn XP, coins, and levels as you complete them for real.
            </p>
            <ul className="mt-5 space-y-2 text-left text-sm text-[var(--color-text-muted)]">
              <li className="flex items-center gap-2">
                <Check size={16} className="shrink-0 text-[var(--color-success)]" /> Level up your character with real progress
              </li>
              <li className="flex items-center gap-2">
                <Check size={16} className="shrink-0 text-[var(--color-success)]" /> Unlock a whole fantasy Adventure Map
              </li>
              <li className="flex items-center gap-2">
                <Check size={16} className="shrink-0 text-[var(--color-success)]" /> Customize your hero and earn cosmetics
              </li>
            </ul>
            <Button className="mt-7 w-full" size="lg" onClick={goNext}>
              Begin Your Adventure <ArrowRight size={18} />
            </Button>
          </Card>
        )}

        {step === 'username' && (
          <Card className="animate-scale-in p-8">
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">What should we call you?</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Choose the name your fellow adventurers will see.</p>
            <Input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value.slice(0, 24))}
              placeholder="Your adventurer name"
              className="mt-5"
              onKeyDown={(e) => e.key === 'Enter' && goNext()}
            />
            <Button className="mt-6 w-full" size="lg" onClick={goNext} disabled={!username.trim()}>
              Continue <ArrowRight size={18} />
            </Button>
          </Card>
        )}

        {step === 'character' && (
          <Card className="animate-scale-in p-6">
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">Create your hero</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Pick a starting look — you can change this anytime.</p>
            <div className="my-5 flex justify-center">
              <CharacterAvatar character={character} size={140} floating />
            </div>
            <div className="max-h-64 overflow-y-auto pr-1">
              <CharacterCustomizer />
            </div>
            <div className="mt-6 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={goNext}>
                <SkipForward size={16} /> Skip
              </Button>
              <Button className="flex-1" onClick={goNext}>
                Continue <ArrowRight size={18} />
              </Button>
            </div>
          </Card>
        )}

        {step === 'preferences' && (
          <Card className="animate-scale-in p-8">
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">What quests excite you?</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Pick a few categories and we'll generate your first quests. Optional — skip if you'd rather choose later.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                    selectedCategories.includes(category)
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-text)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]'
                  }`}
                >
                  {categoryLabel[category]}
                </button>
              ))}
            </div>
            <div className="mt-6 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={goNext}>
                <SkipForward size={16} /> Skip
              </Button>
              <Button className="flex-1" onClick={goNext}>
                Continue <ArrowRight size={18} />
              </Button>
            </div>
          </Card>
        )}

        {step === 'ready' && (
          <Card className="animate-scale-in p-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
              <Check size={30} />
            </div>
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">You're all set, {username.trim() || 'Adventurer'}!</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              We generated your first 3 quests based on what you picked. Starter Village is unlocked — good luck out there.
            </p>
            <Button className="mt-6 w-full" size="lg" onClick={finish}>
              Enter Reality Quest <ArrowRight size={18} />
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
