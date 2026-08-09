import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Coins, Flame, Gamepad2, Plus, ShoppingBag, Sparkles, Swords, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { CharacterAvatar } from '@/components/character/CharacterAvatar';
import { QuestCard } from '@/components/quests/QuestCard';
import { useGameStore } from '@/store/useGameStore';
import { getLevelProgress } from '@/lib/leveling';
import { getIcon } from '@/lib/iconRegistry';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { getGreeting, todayISODate } from '@/lib/date';

export default function Dashboard() {
  const navigate = useNavigate();
  const username = useGameStore((s) => s.username);
  const xp = useGameStore((s) => s.xp);
  const coins = useGameStore((s) => s.coins);
  const streak = useGameStore((s) => s.streak);
  const character = useGameStore((s) => s.character);
  const quests = useGameStore((s) => s.quests);
  const completeQuest = useGameStore((s) => s.completeQuest);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const ensureDailyQuestsNotification = useGameStore((s) => s.ensureDailyQuestsNotification);

  useEffect(() => {
    ensureDailyQuestsNotification();
  }, [ensureDailyQuestsNotification]);

  const progress = getLevelProgress(xp);
  const today = todayISODate();

  const todaysQuests = useMemo(
    () => quests.filter((q) => q.status === 'active' && (!q.deadline || q.deadline <= today)).slice(0, 6),
    [quests, today],
  );

  const dailyXp = useMemo(
    () =>
      quests
        .filter((q) => q.status === 'completed' && q.completedAt && q.completedAt.slice(0, 10) === today)
        .reduce((sum, q) => sum + q.xpReward, 0),
    [quests, today],
  );

  const recentAchievements = [...unlockedAchievements]
    .sort((a, b) => new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime())
    .slice(0, 3)
    .map((u) => ACHIEVEMENTS.find((a) => a.id === u.id))
    .filter((a): a is (typeof ACHIEVEMENTS)[number] => Boolean(a));

  return (
    <div className="flex flex-col gap-5 pb-4">
      <Card className="overflow-hidden bg-hero-gradient p-0 text-white shadow-xl shadow-purple-900/30">
        <div className="flex items-center gap-4 p-5">
          <CharacterAvatar character={character} size={84} className="shrink-0 drop-shadow-lg" floating />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-white/70">{getGreeting()}</p>
            <h1 className="truncate font-display text-xl font-bold">{username || 'Adventurer'}</h1>
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5">Lv {progress.level}</span>
              <span className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5">
                <Coins size={13} /> {coins}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5">
                <Flame size={13} /> {streak.current}
              </span>
            </div>
          </div>
        </div>
        <div className="bg-black/15 px-5 py-3">
          <div className="mb-1 flex justify-between text-xs font-medium text-white/85">
            <span>
              {progress.isMaxLevel ? 'Max level reached' : `${progress.xpIntoLevel} / ${progress.xpNeededForLevel} XP`}
            </span>
            <span>+{dailyXp} XP today</span>
          </div>
          <ProgressBar value={progress.percent} color="linear-gradient(90deg,#fbbf24,#facc15)" trackClassName="bg-white/20" striped height={9} />
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        <QuickAction icon={ShoppingBag} label="Shop" onClick={() => navigate('/shop')} />
        <QuickAction icon={Gamepad2} label="Mini-Games" onClick={() => navigate('/minigames')} />
        <QuickAction icon={Users} label="Friends" onClick={() => navigate('/friends')} />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[var(--color-text)]">Today's Quests</h2>
          <Button size="sm" variant="secondary" onClick={() => navigate('/quests', { state: { openCreate: true } })}>
            <Plus size={15} /> Create Quest
          </Button>
        </div>
        {todaysQuests.length === 0 ? (
          <EmptyState
            icon={Swords}
            title="No quests yet today"
            description="Create one manually or ask Quest Master to generate a few for you."
            action={
              <Button size="sm" onClick={() => navigate('/quests', { state: { openQuestMaster: true } })}>
                <Sparkles size={15} /> Ask Quest Master
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {todaysQuests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} onComplete={() => completeQuest(quest.id)} />
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[var(--color-text)]">Recent Achievements</h2>
          <button className="text-xs font-medium text-[var(--color-primary)]" onClick={() => navigate('/profile', { state: { tab: 'achievements' } })}>
            View all
          </button>
        </div>
        {recentAchievements.length === 0 ? (
          <EmptyState icon={Award} title="No achievements yet" description="Complete quests to start unlocking them." />
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {recentAchievements.map((a) => {
              const Icon = getIcon(a.icon);
              return (
                <Card key={a.id} className="flex flex-col items-center gap-2 p-4 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-hero-gradient text-white">
                    <Icon size={20} />
                  </div>
                  <p className="text-xs font-semibold text-[var(--color-text)]">{a.name}</p>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }: { icon: typeof Plus; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-card-gradient p-3.5 text-center transition-transform hover:-translate-y-0.5 hover:border-[var(--color-primary)]/50"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
        <Icon size={18} />
      </div>
      <span className="text-xs font-medium text-[var(--color-text)]">{label}</span>
    </button>
  );
}
