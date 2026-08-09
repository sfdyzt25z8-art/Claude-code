import { useEffect, useRef } from 'react';
import { Award, Bell, Compass, Flame, PartyPopper, ShoppingBag, Sparkles, TrendingUp } from 'lucide-react';
import type { AppNotification, NotificationType } from '@/types';
import { useGameStore } from '@/store/useGameStore';

const iconByType: Record<NotificationType, typeof Bell> = {
  'daily-quests': Sparkles,
  'area-unlocked': Compass,
  'achievement-unlocked': Award,
  'level-up': TrendingUp,
  'shop-item': ShoppingBag,
  streak: Flame,
  'quest-complete': PartyPopper,
  system: Bell,
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const notifications = useGameStore((s) => s.notifications);
  const markAllRead = useGameStore((s) => s.markAllNotificationsRead);
  const markRead = useGameStore((s) => s.markNotificationRead);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-12 z-50 max-h-[70vh] w-80 max-w-[90vw] overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl animate-scale-in"
    >
      <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
        <p className="text-sm font-semibold text-[var(--color-text)]">Notifications</p>
        {notifications.length > 0 && (
          <button type="button" onClick={markAllRead} className="text-xs font-medium text-[var(--color-primary)] hover:underline">
            Mark all read
          </button>
        )}
      </div>
      {notifications.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-[var(--color-text-muted)]">You're all caught up.</p>
      ) : (
        <ul>
          {notifications.map((n: AppNotification) => {
            const Icon = iconByType[n.type];
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className={`flex w-full gap-3 border-b border-[var(--color-border)] px-4 py-3 text-left last:border-b-0 hover:bg-[var(--color-surface-hover)] ${
                    n.read ? 'opacity-60' : ''
                  }`}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-[var(--color-text)]">{n.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{n.message}</p>
                    <p className="mt-1 text-[10px] text-[var(--color-text-subtle)]">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
