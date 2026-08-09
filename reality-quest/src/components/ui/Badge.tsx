import type { ReactNode } from 'react';
import type { Difficulty, QuestCategory } from '@/types';

interface BadgeProps {
  children: ReactNode;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'primary' | 'gold' | 'accent';
  className?: string;
}

const toneClasses: Record<NonNullable<BadgeProps['tone']>, string> = {
  default: 'bg-[var(--color-surface-hover)] text-[var(--color-text-muted)]',
  primary: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  success: 'bg-[var(--color-success-soft)] text-[var(--color-success)]',
  warning: 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]',
  gold: 'bg-[var(--color-gold-soft)] text-[var(--color-gold)]',
  accent: 'bg-cyan-500/15 text-[var(--color-accent)]',
};

export function Badge({ children, tone = 'default', className = '' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses[tone]} ${className}`}>
      {children}
    </span>
  );
}

const difficultyTone: Record<Difficulty, BadgeProps['tone']> = {
  easy: 'success',
  medium: 'accent',
  hard: 'warning',
  epic: 'danger',
};

const difficultyLabel: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  epic: 'Epic',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <Badge tone={difficultyTone[difficulty]}>{difficultyLabel[difficulty]}</Badge>;
}

const categoryLabel: Record<QuestCategory, string> = {
  school: 'School',
  fitness: 'Fitness',
  creativity: 'Creativity',
  organization: 'Organization',
  personal: 'Personal',
  other: 'Other',
};

export function CategoryBadge({ category }: { category: QuestCategory }) {
  return <Badge tone="primary">{categoryLabel[category]}</Badge>;
}

export { categoryLabel };
