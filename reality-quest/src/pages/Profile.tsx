import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Coins, Flame, LogOut, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { AchievementsPanel } from '@/components/profile/AchievementsPanel';
import { FriendsPanel } from '@/components/profile/FriendsPanel';
import { useGameStore } from '@/store/useGameStore';
import { useAuthStore } from '@/store/useAuthStore';
import { getLevelProgress } from '@/lib/leveling';
import { MAP_AREAS } from '@/lib/mapData';
import { toast } from '@/store/useToastStore';

type Tab = 'overview' | 'achievements' | 'social' | 'settings';

export default function Profile() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialTab = (location.state as { tab?: Tab } | null)?.tab ?? 'overview';
  const [tab, setTab] = useState<Tab>(initialTab);

  const username = useGameStore((s) => s.username);
  const character = useGameStore((s) => s.character);
  const xp = useGameStore((s) => s.xp);
  const coins = useGameStore((s) => s.coins);
  const totalXpEarned = useGameStore((s) => s.totalXpEarned);
  const totalQuestsCompleted = useGameStore((s) => s.totalQuestsCompleted);
  const streak = useGameStore((s) => s.streak);
  const unlockedAreaIds = useGameStore((s) => s.unlockedAreaIds);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const resetAllData = useGameStore((s) => s.resetAllData);
  const signOut = useAuthStore((s) => s.signOut);
  const authUser = useAuthStore((s) => s.currentUser);

  const progress = getLevelProgress(xp);

  function handleReset() {
    if (window.confirm('Reset all Reality Quest progress on this device? This cannot be undone.')) {
      resetAllData();
      toast('Progress reset.', 'info');
    }
  }

  function handleSignOut() {
    signOut();
    navigate('/', { replace: true });
  }

  return (
    <div className="flex flex-col gap-5 pb-4">
      <Card className="flex items-center gap-4 bg-hero-gradient p-5 text-white">
        <CharacterAvatar character={character} size={72} />
        <div>
          <h1 className="font-display text-lg font-bold">{username || 'Adventurer'}</h1>
          <p className="text-sm text-white/80">Level {progress.level} {authUser?.isGuest && '· Guest'}</p>
        </div>
      </Card>

      <div className="flex rounded-xl bg-[var(--color-surface-hover)] p-1">
        {(['overview', 'achievements', 'social', 'settings'] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-colors ${
              tab === t ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow' : 'text-[var(--color-text-muted)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="flex flex-col gap-4">
          <Card className="p-4">
            <div className="mb-1 flex justify-between text-xs font-medium text-[var(--color-text-muted)]">
              <span>XP Progress</span>
              <span>{progress.isMaxLevel ? 'Max level' : `${progress.xpIntoLevel}/${progress.xpNeededForLevel}`}</span>
            </div>
            <ProgressBar value={progress.percent} />
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <StatTile icon={Sparkles} label="Total XP" value={totalXpEarned.toLocaleString()} tone="text-[var(--color-accent)]" />
            <StatTile icon={Coins} label="Coins" value={coins.toLocaleString()} tone="text-[var(--color-gold)]" />
            <StatTile icon={Trophy} label="Quests Completed" value={totalQuestsCompleted.toLocaleString()} tone="text-[var(--color-primary)]" />
            <StatTile icon={Flame} label="Current Streak" value={`${streak.current} days`} tone="text-[var(--color-warning)]" />
          </div>

          <Card className="p-4">
            <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">Longest Streak</p>
            <p className="text-2xl font-bold text-[var(--color-text)]">{streak.longest} days</p>
          </Card>

          <Card className="p-4">
            <p className="mb-2 text-sm font-semibold text-[var(--color-text)]">Adventure Progress</p>
            <div className="mb-1 flex justify-between text-xs font-medium text-[var(--color-text-muted)]">
              <span>{unlockedAreaIds.length} / {MAP_AREAS.length} areas unlocked</span>
              <span>{unlockedAchievements.length} achievements</span>
            </div>
            <ProgressBar value={(unlockedAreaIds.length / MAP_AREAS.length) * 100} color="var(--color-accent)" />
          </Card>
        </div>
      )}

      {tab === 'achievements' && <AchievementsPanel />}
      {tab === 'social' && <FriendsPanel />}

      {tab === 'settings' && (
        <div className="flex flex-col gap-3">
          <Card className="p-4">
            <p className="text-sm font-semibold text-[var(--color-text)]">Account</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {authUser?.isGuest ? 'You are playing as a Guest. Your progress is saved on this device only.' : authUser?.email}
            </p>
            <Button variant="outline" className="mt-3 w-full" onClick={handleSignOut}>
              <LogOut size={15} /> Sign Out
            </Button>
          </Card>
          <Card className="p-4">
            <p className="text-sm font-semibold text-[var(--color-text)]">Reset Progress</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Clears all quests, XP, coins, and customization on this device.</p>
            <Button variant="danger" className="mt-3 w-full" onClick={handleReset}>
              <RotateCcw size={15} /> Reset All Data
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}

function StatTile({ icon: Icon, label, value, tone }: { icon: typeof Sparkles; label: string; value: string; tone: string }) {
  return (
    <Card className="flex flex-col gap-1.5 p-4">
      <Icon size={18} className={tone} />
      <p className="text-lg font-bold text-[var(--color-text)]">{value}</p>
      <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
    </Card>
  );
}
