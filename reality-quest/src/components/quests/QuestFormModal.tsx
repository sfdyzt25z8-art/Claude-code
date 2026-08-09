import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/FormControls';
import { useGameStore } from '@/store/useGameStore';
import { toast } from '@/store/useToastStore';
import { findUnsafeReason } from '@/lib/safety';
import { suggestedXpForDifficulty } from '@/lib/leveling';
import { ALL_CATEGORIES } from '@/lib/questTemplates';
import { categoryLabel } from '@/components/ui/Badge';
import type { Difficulty, QuestCategory } from '@/types';
import { todayISODate } from '@/lib/date';

interface QuestFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function QuestFormModal({ open, onClose }: QuestFormModalProps) {
  const addQuest = useGameStore((s) => s.addQuest);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [category, setCategory] = useState<QuestCategory>('personal');
  const [deadline, setDeadline] = useState('');
  const [xpReward, setXpReward] = useState(suggestedXpForDifficulty('easy'));

  function reset() {
    setTitle('');
    setDescription('');
    setDifficulty('easy');
    setCategory('personal');
    setDeadline('');
    setXpReward(suggestedXpForDifficulty('easy'));
  }

  function handleDifficultyChange(value: Difficulty) {
    setDifficulty(value);
    setXpReward(suggestedXpForDifficulty(value));
  }

  function handleSubmit() {
    if (!title.trim()) {
      toast('Give your quest a title.', 'error');
      return;
    }
    const unsafeReason = findUnsafeReason(`${title} ${description}`);
    if (unsafeReason) {
      toast(unsafeReason, 'error');
      return;
    }
    addQuest({
      title,
      description,
      difficulty,
      category,
      xpReward,
      deadline: deadline || undefined,
      source: 'manual',
    });
    toast('Quest created!', 'success');
    reset();
    onClose();
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose(); }} title="Create a Quest">
      <div className="flex flex-col gap-4">
        <Field label="Quest name" htmlFor="quest-title">
          <Input id="quest-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Finish reading assignment" maxLength={100} autoFocus />
        </Field>
        <Field label="Description" htmlFor="quest-description">
          <Textarea id="quest-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="What does completing this quest involve?" maxLength={500} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Difficulty" htmlFor="quest-difficulty">
            <Select id="quest-difficulty" value={difficulty} onChange={(e) => handleDifficultyChange(e.target.value as Difficulty)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="epic">Epic</option>
            </Select>
          </Field>
          <Field label="Category" htmlFor="quest-category">
            <Select id="quest-category" value={category} onChange={(e) => setCategory(e.target.value as QuestCategory)}>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel[c]}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Deadline (optional)" htmlFor="quest-deadline">
            <Input id="quest-deadline" type="date" min={todayISODate()} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </Field>
          <Field label="XP reward" htmlFor="quest-xp">
            <Input
              id="quest-xp"
              type="number"
              min={1}
              max={1000}
              value={xpReward}
              onChange={(e) => setXpReward(Math.max(1, Math.min(1000, Number(e.target.value) || 1)))}
            />
          </Field>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={() => { reset(); onClose(); }}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>Create Quest</Button>
      </div>
    </Modal>
  );
}
