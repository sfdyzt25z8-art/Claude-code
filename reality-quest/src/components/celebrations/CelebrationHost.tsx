import { Coins, PartyPopper, Sparkles, TrendingUp } from 'lucide-react';
import { useCelebrationStore } from '@/store/useCelebrationStore';
import { Button } from '@/components/ui/Button';
import { Confetti } from '@/components/celebrations/Confetti';
import { getIcon } from '@/lib/iconRegistry';
import { DifficultyBadge } from '@/components/ui/Badge';

export function CelebrationHost() {
  const queue = useCelebrationStore((s) => s.queue);
  const dismiss = useCelebrationStore((s) => s.dismissCurrent);
  const event = queue[0];

  if (!event) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in">
      <Confetti />
      <div className="relative flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-2xl animate-scale-in">
        {event.type === 'quest-complete' && (
          <>
            <div className="flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-hero-gradient text-white shadow-lg shadow-purple-900/40">
              <PartyPopper size={36} />
            </div>
            <div>
              <p className="font-display text-xl font-bold text-glow text-[var(--color-text)]">Quest Complete!</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{event.quest.title}</p>
              <div className="mt-2 flex justify-center">
                <DifficultyBadge difficulty={event.quest.difficulty} />
              </div>
            </div>
            <RewardRow xp={event.xp} coins={event.coins} />
          </>
        )}

        {event.type === 'level-up' && (
          <>
            <div className="flex h-24 w-24 animate-pop items-center justify-center rounded-full bg-gold-gradient text-[#3a2c0d] shadow-lg shadow-amber-900/40">
              <TrendingUp size={40} />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-glow text-[var(--color-text)]">Level Up!</p>
              <p className="mt-1 text-base font-semibold text-[var(--color-gold)]">You reached Level {event.newLevel}</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-[var(--color-gold-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-gold)]">
              <Coins size={16} /> +{event.bonusCoins} bonus coins
            </div>
          </>
        )}

        {event.type === 'achievement' && (
          <>
            <AchievementIcon iconName={event.achievement.icon} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">Achievement Unlocked</p>
              <p className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">{event.achievement.name}</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{event.achievement.description}</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-[var(--color-gold-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-gold)]">
              <Coins size={16} /> +{event.achievement.coinReward} coins
            </div>
          </>
        )}

        {event.type === 'area-unlocked' && (
          <>
            <AreaIcon iconName={event.area.theme.icon} accent={event.area.theme.accent} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-accent)]">New Area Unlocked</p>
              <p className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">{event.area.name}</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{event.area.lore}</p>
            </div>
          </>
        )}

        <Button className="mt-2 w-full" onClick={dismiss}>
          Continue
        </Button>
      </div>
    </div>
  );
}

function RewardRow({ xp, coins }: { xp: number; coins: number }) {
  return (
    <div className="flex gap-3">
      <div className="flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-[var(--color-accent)]">
        <Sparkles size={16} /> +{xp} XP
      </div>
      <div className="flex items-center gap-1.5 rounded-full bg-[var(--color-gold-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-gold)]">
        <Coins size={16} /> +{coins}
      </div>
    </div>
  );
}

function AchievementIcon({ iconName }: { iconName: string }) {
  const Icon = getIcon(iconName);
  return (
    <div className="flex h-20 w-20 animate-pop items-center justify-center rounded-full bg-hero-gradient text-white shadow-lg shadow-purple-900/40">
      <Icon size={34} />
    </div>
  );
}

function AreaIcon({ iconName, accent }: { iconName: string; accent: string }) {
  const Icon = getIcon(iconName);
  return (
    <div
      className="flex h-20 w-20 animate-pop items-center justify-center rounded-full text-white shadow-lg"
      style={{ backgroundColor: accent }}
    >
      <Icon size={34} />
    </div>
  );
}
