import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Compass, CalendarClock, Trophy, MessageSquare,
  Sparkles, Settings, Moon, Sun, LogOut, Crown, Bell,
} from "lucide-react";
import { useAuth } from "../store/auth";
import { useTheme } from "../store/theme";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Notification } from "../types";
import Avatar from "./Avatar";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/planner", label: "Planner", icon: CalendarClock },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/coach", label: "SkillCoach", icon: Sparkles },
  { to: "/progress", label: "Progress", icon: Trophy },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    api.get<{ notifications: Notification[] }>("/users/notifications").then((r) => setNotifications(r.notifications)).catch(() => {});
    const interval = setInterval(() => {
      api.get<{ notifications: Notification[] }>("/users/notifications").then((r) => setNotifications(r.notifications)).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const unread = notifications.filter((n) => !n.readAt).length;

  const markAllRead = async () => {
    await api.post("/users/notifications/read-all").catch(() => {});
    setNotifications((ns) => ns.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200 bg-white px-4 py-6 dark:border-slate-800 dark:bg-slate-900 md:flex">
        <div className="mb-8 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">S</div>
          <span className="text-lg font-bold tracking-tight">SkillSwap</span>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                }`
              }
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-col gap-1 border-t border-slate-200 pt-4 dark:border-slate-800">
          {user.plan === "FREE" && (
            <NavLink to="/pro" className="mb-2 flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-2.5 text-sm font-semibold text-white shadow-sm">
              <Crown className="h-4 w-4" /> Go Pro
            </NavLink>
          )}
          <NavLink to="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
            <Settings className="h-4.5 w-4.5" /> Settings
          </NavLink>
          <button onClick={handleLogout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
            <LogOut className="h-4.5 w-4.5" /> Log out
          </button>
        </div>
      </aside>

      <div className="md:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 sm:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">S</div>
            <span className="font-bold">SkillSwap</span>
          </div>
          <div className="hidden text-sm text-slate-500 dark:text-slate-400 md:block">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowNotifs((s) => !s)}
                className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500" />}
              </button>
              {showNotifs && (
                <div className="absolute right-0 z-30 mt-2 max-h-96 w-80 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-card-hover dark:border-slate-800 dark:bg-slate-900 animate-scale-in">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-semibold">Notifications</span>
                    {unread > 0 && (
                      <button onClick={markAllRead} className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 && (
                    <p className="px-2 py-6 text-center text-sm text-slate-400">You're all caught up.</p>
                  )}
                  {notifications.map((n) => (
                    <div key={n.id} className={`rounded-xl px-2.5 py-2 text-sm ${!n.readAt ? "bg-brand-50 dark:bg-brand-500/10" : ""}`}>
                      <p className="font-medium text-slate-800 dark:text-slate-100">{n.title}</p>
                      {n.body && <p className="text-xs text-slate-500 dark:text-slate-400">{n.body}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button onClick={toggle} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" aria-label="Toggle theme">
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <NavLink to="/settings" className="flex items-center gap-2 rounded-full pl-1">
              <Avatar emoji={user.avatarEmoji} color={user.avatarColor} size={32} />
            </NavLink>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-slate-200 bg-white/95 py-1.5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium ${
                isActive ? "text-brand-600 dark:text-brand-400" : "text-slate-500 dark:text-slate-400"
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
