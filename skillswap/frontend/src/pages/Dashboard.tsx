import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";
import type { UserSkill, LearningGoal, LearningSession, MatchCard, Progress as ProgressType } from "../types";
import { LevelBadge, CompatibilityRing } from "../components/badges";
import Avatar from "../components/Avatar";
import { Flame, Sparkles, ArrowRight, Plus, CalendarClock, Target } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [goals, setGoals] = useState<LearningGoal[]>([]);
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [matches, setMatches] = useState<MatchCard[]>([]);
  const [progress, setProgress] = useState<ProgressType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ skills: UserSkill[] }>("/skills/mine"),
      api.get<{ goals: LearningGoal[] }>("/skills/goals"),
      api.get<{ sessions: LearningSession[] }>(`/sessions?status=SCHEDULED&from=${new Date().toISOString()}`),
      api.get<{ matches: MatchCard[] }>("/matches"),
      api.get<{ progress: ProgressType }>("/progress"),
    ])
      .then(([s, g, sess, m, p]) => {
        setSkills(s.skills);
        setGoals(g.goals.filter((x) => x.status === "ACTIVE"));
        setSessions(sess.sessions.slice(0, 3));
        setMatches(m.matches.slice(0, 3));
        setProgress(p.progress);
      })
      .finally(() => setLoading(false));
  }, []);

  const teach = skills.filter((s) => s.type === "TEACH");
  const learn = skills.filter((s) => s.type === "LEARN");

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {getGreeting()}, {user?.firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here's where your learning stands today.</p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-2.5 dark:border-orange-500/20 dark:bg-orange-500/10">
          <Flame className="h-5 w-5 text-orange-500" />
          <span className="text-sm font-semibold text-orange-700 dark:text-orange-300">
            {progress?.currentStreak || 0} day streak
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Skills teaching" value={progress?.skillsTeaching ?? 0} />
        <StatTile label="Skills learning" value={progress?.skillsLearning ?? 0} />
        <StatTile label="Sessions done" value={progress?.sessionsCompleted ?? 0} />
        <StatTile label="Learning hours" value={progress?.learningHours ?? 0} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Recommended matches */}
          <section className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100">Recommended matches</h2>
              <Link to="/discover" className="flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
                See all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {matches.length === 0 ? (
              <EmptyState text="Add a few more skills to unlock matches." cta="Update skills" to="/settings" />
            ) : (
              <div className="space-y-3">
                {matches.map((m) => (
                  <Link key={m.id} to="/discover" className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/50 dark:border-slate-800 dark:hover:bg-slate-800/50">
                    <Avatar emoji={m.avatarEmoji} color={m.avatarColor} size={44} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-800 dark:text-slate-100">{m.firstName}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{m.matchReasons[0]}</p>
                    </div>
                    <CompatibilityRing score={m.compatibility} size={44} />
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming sessions */}
          <section className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-slate-800 dark:text-slate-100">Upcoming sessions</h2>
              <Link to="/planner" className="flex items-center gap-1 text-sm font-medium text-brand-600 dark:text-brand-400">
                Planner <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {sessions.length === 0 ? (
              <EmptyState text="No sessions scheduled yet." cta="Schedule one" to="/planner" />
            ) : (
              <div className="space-y-3">
                {sessions.map((s) => (
                  <div key={s.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-800 dark:text-slate-100">{s.topic}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {format(new Date(s.scheduledAt), "EEE, MMM d · h:mm a")} · {s.skill.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5">
          {/* My skills */}
          <section className="card p-5">
            <h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">My skills</h2>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Teaching</p>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {teach.length === 0 && <span className="text-sm text-slate-400">None yet</span>}
              {teach.map((s) => (
                <span key={s.id} className="badge bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{s.skill.name}</span>
              ))}
            </div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Learning</p>
            <div className="flex flex-wrap gap-1.5">
              {learn.length === 0 && <span className="text-sm text-slate-400">None yet</span>}
              {learn.map((s) => (
                <span key={s.id} className="badge bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">{s.skill.name} <LevelBadge level={s.level} /></span>
              ))}
            </div>
          </section>

          {/* Current goals */}
          <section className="card p-5">
            <h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">Current goals</h2>
            {goals.length === 0 ? (
              <EmptyState text="No active goals yet." cta="Ask SkillCoach" to="/coach" />
            ) : (
              <div className="space-y-3">
                {goals.slice(0, 4).map((g) => (
                  <div key={g.id}>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                        <Target className="h-3.5 w-3.5 shrink-0 text-brand-500" /> {g.title}
                      </p>
                      <span className="text-xs text-slate-400">{g.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${g.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SkillCoach teaser */}
          <Link to="/coach" className="card block bg-gradient-to-br from-brand-600 to-violet-600 p-5 text-white shadow-card-hover">
            <Sparkles className="mb-2 h-6 w-6" />
            <h2 className="font-semibold">Ask SkillCoach</h2>
            <p className="mt-1 text-sm text-brand-100">Get a personalized roadmap, quiz, or project idea in seconds.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-4">
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

function EmptyState({ text, cta, to }: { text: string; cta: string; to: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-200 py-8 text-center dark:border-slate-800">
      <p className="text-sm text-slate-400">{text}</p>
      <Link to={to} className="btn-secondary text-xs">
        <Plus className="h-3.5 w-3.5" /> {cta}
      </Link>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
