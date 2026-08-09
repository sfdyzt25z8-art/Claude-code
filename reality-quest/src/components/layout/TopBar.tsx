import { useState } from 'react';
import { Bell, Coins, Flame } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { navItems } from '@/components/layout/navConfig';
import { NotificationPanel } from '@/components/layout/NotificationPanel';
import { useGameStore } from '@/store/useGameStore';

export function TopBar() {
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const coins = useGameStore((s) => s.coins);
  const streak = useGameStore((s) => s.streak.current);
  const unreadCount = useGameStore((s) => s.notifications.filter((n) => !n.read).length);

  const currentLabel = navItems.find((item) =>
    item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path),
  )?.label;

  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg-elevated)]/90 px-4 py-3 backdrop-blur">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-hero-gradient text-white shadow-md shadow-purple-900/30">
        <span className="text-sm font-bold">RQ</span>
      </div>
      <span className="font-display font-semibold text-[var(--color-text)]">{currentLabel ?? 'Reality Quest'}</span>

      <div className="ml-auto flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5">
          <Flame size={15} className="text-[var(--color-warning)]" />
          <span className="text-xs font-semibold text-[var(--color-text)]">{streak}</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5">
          <Coins size={15} className="text-[var(--color-gold)]" />
          <span className="text-xs font-semibold text-[var(--color-text)]">{coins}</span>
        </div>
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-danger)] px-1 text-[9px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
        </div>
      </div>
    </header>
  );
}
