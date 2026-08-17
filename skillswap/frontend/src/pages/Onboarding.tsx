import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../store/auth";
import { api } from "../lib/api";
import { useToast } from "../store/toast";
import { ArrowRight, ArrowLeft, Plus, X, MessageCircle, Video, MapPin, Users, Check } from "lucide-react";
import type { LearningFormat, SkillCategory, SkillLevel } from "../types";

const CATEGORIES: { value: SkillCategory; label: string }[] = [
  { value: "TECHNOLOGY", label: "Technology" },
  { value: "LANGUAGE", label: "Language" },
  { value: "MUSIC", label: "Music" },
  { value: "ART_DESIGN", label: "Art & Design" },
  { value: "BUSINESS", label: "Business" },
  { value: "FITNESS_HEALTH", label: "Fitness & Health" },
  { value: "COOKING", label: "Cooking" },
  { value: "WRITING", label: "Writing" },
  { value: "ACADEMIC", label: "Academic" },
  { value: "LIFESTYLE", label: "Lifestyle" },
  { value: "OTHER", label: "Other" },
];
const LEVELS: SkillLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const FORMATS: { value: LearningFormat; label: string; icon: typeof MessageCircle; desc: string }[] = [
  { value: "CHAT", label: "Chat", icon: MessageCircle, desc: "Text-based, at your own pace" },
  { value: "VIDEO_CALL", label: "Video call", icon: Video, desc: "Face-to-face over video" },
  { value: "IN_PERSON", label: "In person", icon: MapPin, desc: "Meet locally (adults only)" },
  { value: "SHARED_PROJECT", label: "Shared project", icon: Users, desc: "Learn by building together" },
];

interface DraftSkill {
  name: string;
  category: SkillCategory;
  level: SkillLevel;
}

export default function Onboarding() {
  const { user, initialized, refresh } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [teach, setTeach] = useState<DraftSkill[]>([]);
  const [learn, setLearn] = useState<DraftSkill[]>([]);
  const [teachInput, setTeachInput] = useState({ name: "", category: "OTHER" as SkillCategory, level: "INTERMEDIATE" as SkillLevel });
  const [learnInput, setLearnInput] = useState({ name: "", category: "OTHER" as SkillCategory, level: "BEGINNER" as SkillLevel });
  const [goals, setGoals] = useState("");
  const [weeklyHours, setWeeklyHours] = useState(3);
  const [formats, setFormats] = useState<LearningFormat[]>(["CHAT", "VIDEO_CALL"]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setGoals(user.goals || "");
  }, [user]);

  if (!initialized) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.onboardingComplete) return <Navigate to="/dashboard" replace />;

  const addSkill = (which: "teach" | "learn") => {
    const input = which === "teach" ? teachInput : learnInput;
    if (!input.name.trim()) return;
    const list = which === "teach" ? teach : learn;
    if (list.some((s) => s.name.toLowerCase() === input.name.trim().toLowerCase())) return;
    const setList = which === "teach" ? setTeach : setLearn;
    setList([...list, { ...input, name: input.name.trim() }]);
    if (which === "teach") setTeachInput({ ...teachInput, name: "" });
    else setLearnInput({ ...learnInput, name: "" });
  };

  const removeSkill = (which: "teach" | "learn", name: string) => {
    if (which === "teach") setTeach(teach.filter((s) => s.name !== name));
    else setLearn(learn.filter((s) => s.name !== name));
  };

  const toggleFormat = (f: LearningFormat) => {
    if (f === "IN_PERSON" && user.isMinor) return;
    setFormats((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));
  };

  const steps = [
    { title: "What can you teach?", subtitle: "List the skills you're confident helping someone else learn." },
    { title: "What do you want to learn?", subtitle: "We'll use this to find people who can teach you." },
    { title: "Your goals & time", subtitle: "Tell us what you're working toward and how much time you have." },
    { title: "How do you like to learn?", subtitle: "Pick every format you're open to." },
    { title: "You're all set!", subtitle: "Review before we build your first matches." },
  ];

  const canContinue = () => {
    if (step === 0) return teach.length > 0;
    if (step === 1) return learn.length > 0;
    if (step === 2) return goals.trim().length > 0;
    if (step === 3) return formats.length > 0;
    return true;
  };

  const finish = async () => {
    setSaving(true);
    try {
      for (const s of teach) {
        await api.post("/skills/mine", { name: s.name, category: s.category, type: "TEACH", level: s.level });
      }
      for (const s of learn) {
        await api.post("/skills/mine", { name: s.name, category: s.category, type: "LEARN", level: s.level });
      }
      await api.post("/skills/goals", { title: goals.trim() });
      await api.patch("/users/me", {
        goals: goals.trim(),
        weeklyHours,
        preferredFormats: formats,
        onboardingComplete: true,
      });
      await refresh();
      push("Welcome to SkillSwap! Check out your first matches.", "success");
      navigate("/dashboard");
    } catch {
      push("Something went wrong finishing onboarding. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-white px-4 py-10 dark:from-slate-950 dark:to-slate-950">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">S</div>
          <span className="text-lg font-bold">SkillSwap</span>
        </div>

        <div className="mb-6 flex gap-1.5">
          {steps.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-brand-600" : "bg-slate-200 dark:bg-slate-800"}`} />
          ))}
        </div>

        <div className="card p-6 sm:p-8">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{steps[step].title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{steps[step].subtitle}</p>

          <div className="mt-6">
            {(step === 0 || step === 1) && (
              <SkillStep
                which={step === 0 ? "teach" : "learn"}
                input={step === 0 ? teachInput : learnInput}
                setInput={step === 0 ? setTeachInput : setLearnInput}
                list={step === 0 ? teach : learn}
                onAdd={() => addSkill(step === 0 ? "teach" : "learn")}
                onRemove={(name) => removeSkill(step === 0 ? "teach" : "learn", name)}
              />
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <label className="label">Your learning goals</label>
                  <textarea
                    className="input min-h-[100px] resize-none"
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="e.g. Learn conversational Spanish for an upcoming trip"
                    maxLength={500}
                  />
                </div>
                <div>
                  <label className="label">Hours per week you can spend learning: <span className="font-semibold text-brand-600 dark:text-brand-400">{weeklyHours}</span></label>
                  <input type="range" min={1} max={20} value={weeklyHours} onChange={(e) => setWeeklyHours(Number(e.target.value))} className="w-full accent-brand-600" />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FORMATS.map((f) => {
                  const disabled = f.value === "IN_PERSON" && user.isMinor;
                  const active = formats.includes(f.value);
                  return (
                    <button
                      type="button"
                      key={f.value}
                      disabled={disabled}
                      onClick={() => toggleFormat(f.value)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        active ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <f.icon className="mt-0.5 h-5 w-5 text-brand-600 dark:text-brand-400" />
                      <span>
                        <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{f.label}</span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">{disabled ? "Disabled for accounts under 18" : f.desc}</span>
                      </span>
                      {active && <Check className="ml-auto h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />}
                    </button>
                  );
                })}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4 text-sm">
                <ReviewRow label="You can teach" items={teach.map((s) => s.name)} />
                <ReviewRow label="You want to learn" items={learn.map((s) => s.name)} />
                <ReviewRow label="Goals" items={[goals]} />
                <ReviewRow label="Weekly time" items={[`${weeklyHours} hrs/week`]} />
                <ReviewRow label="Formats" items={formats.map((f) => FORMATS.find((x) => x.value === f)?.label || f)} />
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn-ghost disabled:opacity-0"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step < steps.length - 1 ? (
              <button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canContinue()} className="btn-primary">
                Continue <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={finish} disabled={saving} className="btn-primary">
                {saving ? "Setting up..." : "Finish & find matches"} <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-slate-700 dark:text-slate-200">{items.filter(Boolean).join(", ") || "—"}</p>
    </div>
  );
}

function SkillStep({
  which,
  input,
  setInput,
  list,
  onAdd,
  onRemove,
}: {
  which: "teach" | "learn";
  input: DraftSkill;
  setInput: (d: DraftSkill) => void;
  list: DraftSkill[];
  onAdd: () => void;
  onRemove: (name: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          className="input flex-1"
          placeholder={which === "teach" ? "e.g. Video Editing" : "e.g. Spanish"}
          value={input.name}
          onChange={(e) => setInput({ ...input, name: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), onAdd())}
        />
        <select className="input sm:w-40" value={input.category} onChange={(e) => setInput({ ...input, category: e.target.value as SkillCategory })}>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <select className="input sm:w-36" value={input.level} onChange={(e) => setInput({ ...input, level: e.target.value as SkillLevel })}>
          {LEVELS.map((l) => (
            <option key={l} value={l}>{l.charAt(0) + l.slice(1).toLowerCase()}</option>
          ))}
        </select>
        <button type="button" onClick={onAdd} className="btn-secondary shrink-0">
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      {list.length === 0 ? (
        <p className="text-sm text-slate-400">No skills added yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {list.map((s) => (
            <span key={s.name} className="badge gap-1.5 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
              {s.name} · {s.level.charAt(0) + s.level.slice(1).toLowerCase()}
              <button type="button" onClick={() => onRemove(s.name)} className="ml-0.5">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
