import { useState } from "react";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";
import { useToast } from "../store/toast";
import { Check, Crown, Sparkles } from "lucide-react";

const FREE_FEATURES = ["Basic matching", "Basic goals & planner", "Basic learning sessions", "Basic progress tracking", "12 SkillCoach messages / day"];
const PRO_FEATURES = ["Advanced AI coaching (unlimited SkillCoach)", "Advanced matching insights", "Detailed progress analytics", "Unlimited learning plans", "Advanced project planning"];

export default function Pro() {
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [loading, setLoading] = useState(false);

  const isPro = user?.plan === "PRO";

  const upgrade = async () => {
    setLoading(true);
    try {
      await api.post("/subscription/upgrade");
      await refresh();
      push("Welcome to SkillSwap Pro! ⭐", "success");
    } finally {
      setLoading(false);
    }
  };

  const downgrade = async () => {
    if (!confirm("Cancel SkillSwap Pro? You'll lose access to advanced features immediately.")) return;
    setLoading(true);
    try {
      await api.post("/subscription/downgrade");
      await refresh();
      push("You've moved back to the Free plan.", "info");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-6">
      <div className="text-center">
        <span className="badge mx-auto mb-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white"><Crown className="h-3 w-3" /> SkillSwap Pro</span>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Learn faster with Pro</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Unlimited AI coaching, deeper matching, and full progress analytics.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold text-slate-800 dark:text-slate-100">Free</h2>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">$0</p>
          <ul className="mt-4 space-y-2">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /> {f}
              </li>
            ))}
          </ul>
          {!isPro && <p className="mt-5 text-center text-xs font-medium text-slate-400">Your current plan</p>}
        </div>

        <div className="card relative overflow-hidden border-brand-300 p-6 dark:border-brand-500/40">
          <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-100 dark:bg-brand-500/10" />
          <h2 className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100"><Sparkles className="h-4 w-4 text-brand-500" /> Pro</h2>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">$9<span className="text-sm font-normal text-slate-400">/mo</span></p>
          <ul className="mt-4 space-y-2">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-5">
            {isPro ? (
              <button onClick={downgrade} disabled={loading} className="btn-secondary w-full">{loading ? "..." : "Cancel Pro"}</button>
            ) : (
              <button onClick={upgrade} disabled={loading} className="btn-primary w-full">{loading ? "Upgrading..." : "Upgrade to Pro"}</button>
            )}
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        No real payment is processed in this demo — upgrading instantly unlocks Pro features on your account.
      </p>
    </div>
  );
}
