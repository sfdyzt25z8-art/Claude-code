import { NavLink } from 'react-router-dom';
import { navItems } from '@/components/layout/navConfig';

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--color-border)] bg-[var(--color-bg-elevated)]/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
              isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'bg-[var(--color-primary-soft)]' : ''
                }`}
              >
                <item.icon size={19} strokeWidth={2.1} />
              </div>
              {item.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
