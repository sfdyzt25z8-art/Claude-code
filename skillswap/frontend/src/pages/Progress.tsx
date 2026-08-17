import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Progress as ProgressType } from "../types";
import { Flame, Trophy, Lock, Crown } from "lucide-react";

export default function Progress() {
  const [progress, setProgress] = useState<ProgressType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ progress: ProgressType }>("/progress").then((r) => setProgress(r.progress)).finally(() => setLoading(false));
  }, []);

  if (loading || !progress) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const maxWeekMinutes = Math.max(1, ...(progress.analytics?.minutesByWeek.map((w) => w.minutes) || [1]));

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Your progress</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Track how far you've come — no leaderboards, just your own growth.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={<Flame className="h-5 w-5 text-orange-500" />} label="Current streak" value={`${progress.currentStreak}d`} />
        <StatCard icon={<Trophy className="h-5 w-5 text-amber-500" />} label="Longest streak" value={`${progress.longestStreak}d`} />
        <StatCard icon={<span>📚</span>} label="Sessions completed" value={progress.sessionsCompleted} />
        <StatCard icon={<span>⏱️</span>} label="Learning hours" value={progress.learningHours} />
      </div>

      <section className="card p-5">
        <h2 className="mb-4 font-semibold text-slate-800 dark:text-slate-100">Achievement badges</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {progress.badges.map((b) => (
            <div key={b.key} className={`flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center ${b.earned ? "border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10" : "border-slate-100 opacity-50 dark:border-slate-800"}`}>
              <span className="text-3xl">{b.emoji}</span>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{b.title}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{b.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Detailed analytics</h2>
          {!progress.isPro && (
            <Link to="/pro" className="badge bg-gradient-to-r from-amber-400 to-orange-500 text-white">
              <Crown className="h-3 w-3" /> Pro
            </Link>
          )}
        </div>

        {!progress.isPro ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-800">
            <Lock className="h-6 w-6 text-slate-300" />
            <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">
              Upgrade to SkillSwap Pro to see minutes learned by skill and week-over-week trends.
            </p>
            <Link to="/pro" className="btn-primary text-sm">Upgrade to Pro</Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Minutes by skill</p>
              <div className="space-y-2">
                {(progress.analytics?.minutesBySkill || []).map((s) => (
                  <div key={s.skill} className="flex items-center gap-3">
                    <span className="w-28 shrink-0 truncate text-sm text-slate-600 dark:text-slate-300">{s.skill}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, (s.minutes / maxWeekMinutes) * 100)}%` }} />
                    </div>
                    <span className="w-12 shrink-0 text-right text-xs text-slate-400">{s.minutes}m</span>
                  </div>
                ))}
                {(progress.analytics?.minutesBySkill.length ?? 0) === 0 && <p className="text-sm text-slate-400">No completed sessions yet.</p>}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Last 8 weeks</p>
              <div className="flex items-end gap-2">
                {(progress.analytics?.minutesByWeek || []).map((w) => (
                  <div key={w.weekStart} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-24 w-full items-end">
                      <div className="w-full rounded-t-md bg-brand-500" style={{ height: `${Math.max(4, (w.minutes / maxWeekMinutes) * 100)}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400">{w.weekStart.slice(5)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800">{icon}</div>
      <div>
        <p className="text-lg font-bold text-slate-900 dark:text-white">{value}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}
