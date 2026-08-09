import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useGameStore } from '@/store/useGameStore';

interface Question {
  q: string;
  choices: string[];
  answerIndex: number;
}

const QUESTIONS: Question[] = [
  { q: 'What is generally the best way to remember new information?', choices: ['Cramming right before a test', 'Spaced repetition over time', 'Reading it once', 'Ignoring it'], answerIndex: 1 },
  { q: 'Which of these is a healthy daily habit?', choices: ['Drinking water regularly', 'Skipping all meals', 'Never sleeping', 'Avoiding all breaks'], answerIndex: 0 },
  { q: 'What does XP typically stand for in games?', choices: ['Extra Points', 'Experience Points', 'Expert Player', 'Exit Program'], answerIndex: 1 },
  { q: 'Which planet is known as the Red Planet?', choices: ['Venus', 'Jupiter', 'Mars', 'Saturn'], answerIndex: 2 },
  { q: 'What is a good first step when starting a big task?', choices: ['Wait until the deadline', 'Break it into smaller steps', 'Avoid planning', 'Do it all at once with no plan'], answerIndex: 1 },
  { q: 'How many days are typically in a week?', choices: ['5', '6', '7', '8'], answerIndex: 2 },
];

export function QuickQuiz() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const grantReward = useGameStore((s) => s.grantMiniGameReward);

  const question = QUESTIONS[index];

  function choose(choiceIndex: number) {
    if (selected !== null) return;
    setSelected(choiceIndex);
    const correct = choiceIndex === question.answerIndex;
    if (correct) {
      setScore((s) => s + 1);
      grantReward(10, 0, 'Quick Quiz');
    }
    window.setTimeout(() => {
      if (index + 1 < QUESTIONS.length) {
        setIndex((i) => i + 1);
        setSelected(null);
      } else {
        setFinished(true);
      }
    }, 700);
  }

  function reset() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <Card className="flex flex-col items-center gap-3 p-6 text-center">
        <p className="font-display text-lg font-bold text-[var(--color-text)]">Quiz Complete!</p>
        <p className="text-sm text-[var(--color-text-muted)]">
          You scored {score} / {QUESTIONS.length} and earned {score * 10} XP.
        </p>
        <Button size="sm" onClick={reset}>
          <RotateCcw size={14} /> Play Again
        </Button>
      </Card>
    );
  }

  return (
    <div>
      <p className="mb-1 text-xs font-medium text-[var(--color-text-subtle)]">
        Question {index + 1} / {QUESTIONS.length} · Score: {score}
      </p>
      <Card className="p-4">
        <p className="mb-4 font-medium text-[var(--color-text)]">{question.q}</p>
        <div className="flex flex-col gap-2">
          {question.choices.map((choice, i) => {
            const isSelected = selected === i;
            const isCorrect = i === question.answerIndex;
            const showResult = selected !== null;
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                disabled={selected !== null}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors ${
                  showResult && isCorrect
                    ? 'border-[var(--color-success)] bg-[var(--color-success-soft)] text-[var(--color-success)]'
                    : showResult && isSelected
                      ? 'border-[var(--color-danger)] bg-[var(--color-danger-soft)] text-[var(--color-danger)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-text)]'
                }`}
              >
                {choice}
                {showResult && isCorrect && <CheckCircle2 size={16} />}
                {showResult && isSelected && !isCorrect && <XCircle size={16} />}
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
