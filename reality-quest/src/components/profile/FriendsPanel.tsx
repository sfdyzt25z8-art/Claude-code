import { useState } from 'react';
import { Crown, Trophy, UserPlus, Users, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormControls';
import { useGameStore } from '@/store/useGameStore';
import { toast } from '@/store/useToastStore';
import { getLevelProgress } from '@/lib/leveling';

export function FriendsPanel() {
  const [username, setUsername] = useState('');
  const friends = useGameStore((s) => s.friends);
  const addFriend = useGameStore((s) => s.addFriend);
  const removeFriend = useGameStore((s) => s.removeFriend);
  const myUsername = useGameStore((s) => s.username) || 'You';
  const myXp = useGameStore((s) => s.xp);
  const myLevel = getLevelProgress(myXp).level;

  function handleAdd() {
    const result = addFriend(username);
    if (result.ok) {
      toast('Friend added!', 'success');
      setUsername('');
    } else {
      toast(result.reason ?? 'Could not add friend.', 'error');
    }
  }

  const leaderboard = [{ id: 'me', username: myUsername, level: myLevel, xp: myXp, isMe: true }, ...friends.map((f) => ({ ...f, isMe: false }))].sort(
    (a, b) => b.xp - a.xp,
  );

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text)]">
          <UserPlus size={15} /> Add a friend
        </p>
        <p className="mb-3 text-xs text-[var(--color-text-muted)]">
          Friends are local to your device for now — no personal data is shared or exposed anywhere.
        </p>
        <div className="flex gap-2">
          <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Friend's username" onKeyDown={(e) => e.key === 'Enter' && handleAdd()} />
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Card>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text)]">
          <Trophy size={15} className="text-[var(--color-gold)]" /> Leaderboard
        </p>
        <Card className="divide-y divide-[var(--color-border)] overflow-hidden">
          {leaderboard.map((entry, i) => (
            <div key={entry.id} className={`flex items-center gap-3 p-3.5 ${entry.isMe ? 'bg-[var(--color-primary-soft)]' : ''}`}>
              <span className="w-5 text-center text-sm font-bold text-[var(--color-text-subtle)]">
                {i === 0 ? <Crown size={16} className="text-[var(--color-gold)]" /> : i + 1}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--color-text)]">
                  {entry.username} {entry.isMe && <span className="text-xs text-[var(--color-primary)]">(you)</span>}
                </p>
                <p className="text-xs text-[var(--color-text-muted)]">Level {entry.level} · {entry.xp} XP</p>
              </div>
              {!entry.isMe && (
                <button
                  type="button"
                  aria-label="Remove friend"
                  onClick={() => removeFriend(entry.id)}
                  className="text-[var(--color-text-subtle)] hover:text-[var(--color-danger)]"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
        </Card>
      </div>

      {friends.length === 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] p-4 text-xs text-[var(--color-text-muted)]">
          <Users size={16} className="shrink-0" /> Add friends to compare levels and XP on the leaderboard.
        </div>
      )}
    </div>
  );
}
