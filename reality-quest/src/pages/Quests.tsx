import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Sparkles, Swords } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { QuestCard } from '@/components/quests/QuestCard';
import { QuestFormModal } from '@/components/quests/QuestFormModal';
import { QuestMasterModal } from '@/components/quests/QuestMasterModal';
import { useGameStore } from '@/store/useGameStore';

type Filter = 'active' | 'completed';

export default function Quests() {
  const location = useLocation();
  const quests = useGameStore((s) => s.quests);
  const completeQuest = useGameStore((s) => s.completeQuest);
  const deleteQuest = useGameStore((s) => s.deleteQuest);

  const [filter, setFilter] = useState<Filter>('active');
  const [formOpen, setFormOpen] = useState(false);
  const [masterOpen, setMasterOpen] = useState(false);

  useEffect(() => {
    const state = location.state as { openCreate?: boolean; openQuestMaster?: boolean } | null;
    if (state?.openCreate) setFormOpen(true);
    if (state?.openQuestMaster) setMasterOpen(true);
  }, [location.state]);

  const filtered = quests.filter((q) => q.status === filter);

  return (
    <div className="flex flex-col gap-5 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-[var(--color-text)]">Quests</h1>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setMasterOpen(true)}>
            <Sparkles size={15} /> Quest Master
          </Button>
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={15} /> New
          </Button>
        </div>
      </div>

      <div className="flex rounded-xl bg-[var(--color-surface-hover)] p-1">
        {(['active', 'completed'] as Filter[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition-colors ${
              filter === f ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow' : 'text-[var(--color-text-muted)]'
            }`}
          >
            {f} ({quests.filter((q) => q.status === f).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Swords}
          title={filter === 'active' ? 'No active quests' : 'No completed quests yet'}
          description={
            filter === 'active'
              ? 'Create a quest yourself, or let Quest Master generate a few based on a goal.'
              : 'Complete a quest to see it appear here.'
          }
          action={
            filter === 'active' ? (
              <Button size="sm" onClick={() => setFormOpen(true)}>
                <Plus size={15} /> Create Quest
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((quest) => (
            <QuestCard
              key={quest.id}
              quest={quest}
              onComplete={filter === 'active' ? () => completeQuest(quest.id) : undefined}
              onDelete={filter === 'active' ? () => deleteQuest(quest.id) : undefined}
            />
          ))}
        </div>
      )}

      <QuestFormModal open={formOpen} onClose={() => setFormOpen(false)} />
      <QuestMasterModal open={masterOpen} onClose={() => setMasterOpen(false)} />
    </div>
  );
}
