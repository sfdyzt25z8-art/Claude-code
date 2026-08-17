import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../store/auth";
import { ArrowRight, Sparkles, Users, Calendar, ShieldCheck, Trophy, MessageCircle } from "lucide-react";
import { useTheme } from "../store/theme";
import { Moon, Sun } from "lucide-react";

const FEATURES = [
  { icon: Users, title: "Smart matching", desc: "We score every potential learning partner and explain exactly why you match." },
  { icon: Calendar, title: "Learning planner", desc: "Schedule sessions, set recurring practice, and track goals on one calendar." },
  { icon: Sparkles, title: "SkillCoach AI", desc: "Get roadmaps, practice exercises, and quizzes from your personal AI learning coach." },
  { icon: Trophy, title: "Progress & badges", desc: "Track streaks, hours learned, and celebrate milestones — without the pressure." },
  { icon: MessageCircle, title: "Safe messaging", desc: "Chat with matches, with built-in blocking and reporting to keep things safe." },
  { icon: ShieldCheck, title: "Privacy by default", desc: "Share only what you want. Stricter protections automatically apply for younger users." },
];

export default function Landing() {
  const { user, initialized } = useAuth();
  const { theme, toggle } = useTheme();

  if (initialized && user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-950">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">S</div>
          <span className="text-lg font-bold tracking-tight">SkillSwap</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/signup" className="btn-primary">Get started</Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 pb-16 pt-10 text-center sm:pt-20">
        <span className="badge mb-5 bg-brand-100 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
          🎓 Turn free time into new skills
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
          Learn anything. <span className="text-brand-600 dark:text-brand-400">Teach what you know.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          SkillSwap matches you with people who can teach you what you want to learn — in exchange for
          what you already know. No expensive courses, just people helping people.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/signup" className="btn-primary px-6 py-3 text-base">
            Find your first match <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/login" className="btn-secondary px-6 py-3 text-base">I already have an account</Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <div className="card p-6 sm:p-8">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Example match</p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              "I can teach basic video editing. I want to learn Spanish."
            </p>
            <span className="badge shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">92% match</span>
          </div>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Matched with someone who can teach Spanish and wants to learn video editing — a perfect two-way trade.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-400 dark:border-slate-800">
        SkillSwap — learn together, safely.
      </footer>
    </div>
  );
}
