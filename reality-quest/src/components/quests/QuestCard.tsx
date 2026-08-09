import { useState } from 'react';
import { Calendar, CheckCircle2, Coins, Sparkles, Trash2 } from 'lucide-react';
import type { Quest } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DifficultyBadge, CategoryBadge } from '@/components/ui/Badge';
import { formatFriendlyDate, isOverdue } from '@/lib/date';

interface QuestCardProps {
  quest: Quest;
  onComplete?: () => void;
  onDelete?: () => void;
}

export function QuestCard({ quest, onComplete, onDelete }: QuestCardProps) {
  const [completing, setCompleting] = useState(false);
  const overdue = isOverdue(quest.deadline, quest.status);
  const completed = quest.status === 'completed';

  function handleComplete() {
    if (completing || completed) return;
    setCompleting(true);
    window.setTimeout(() => {
      onComplete?.();
    }, 180);
  }

  return (
    <Card
      hoverable
      className={`p-4 transition-all ${completed ? 'opacity-60' : ''} ${completing ? 'scale-[0.98] opacity-70' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleComplete}
          disabled={completed}
          aria-label={completed ? 'Quest completed' : 'Complete quest'}
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
            completed
              ? 'border-[var(--color-success)] bg-[var(--color-success)] text-white'
              : 'border-[var(--color-border)] text-transparent hover:border-[var(--color-success)] hover:text-[var(--color-success)]/60'
          }`}
        >
          <CheckCircle2 size={16} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className={`font-medium text-[var(--color-text)] ${completed ? 'line-through' : ''}`}>{quest.title}</p>
            {onDelete && !completed && (
              <button type="button" onClick={onDelete} aria-label="Delete quest" className="shrink-0 text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]">
                <Trash2 size={15} />
              </button>
            )}
          </div>
          {quest.description && <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{quest.description}</p>}

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <DifficultyBadge difficulty={quest.difficulty} />
            <CategoryBadge category={quest.category} />
            {quest.source === 'quest-master' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-xs font-semibold text-[var(--color-accent)]">
                <Sparkles size={11} /> Quest Master
              </span>
            )}
            {quest.deadline && (
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${overdue ? 'text-[var(--color-danger)]' : 'text-[var(--color-text-subtle)]'}`}>
                <Calendar size={11} /> {formatFriendlyDate(quest.deadline)}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1 text-[var(--color-accent)]">
              <Sparkles size={12} /> {quest.xpReward} XP
            </span>
            <span className="flex items-center gap-1 text-[var(--color-gold)]">
              <Coins size={12} /> {quest.coinReward}
            </span>
          </div>
        </div>
      </div>

      {!completed && onComplete && (
        <Button size="sm" variant="secondary" className="mt-3 w-full" onClick={handleComplete}>
          <CheckCircle2 size={15} /> Mark Complete
        </Button>
      )}
    </Card>
  );
}
