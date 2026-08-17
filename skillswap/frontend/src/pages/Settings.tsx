import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../store/auth";
import { api, ApiError } from "../lib/api";
import { useToast } from "../store/toast";
import type { LearningFormat, SkillCategory, SkillLevel, UserSkill } from "../types";
import { Plus, X, ShieldOff, Trash2, MessageCircle, Video, MapPin, Users } from "lucide-react";

const TABS = ["Profile", "Skills", "Privacy & Safety", "Account"] as const;
type Tab = (typeof TABS)[number];

export default function Settings() {
  const [tab, setTab] = useState<Tab>("Profile");

  return (
    <div className="animate-fade-in space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 border-b-2 px-3.5 py-2.5 text-sm font-medium transition ${
              tab === t ? "border-brand-600 text-brand-600 dark:text-brand-400" : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Profile" && <ProfileTab />}
      {tab === "Skills" && <SkillsTab />}
      {tab === "Privacy & Safety" && <PrivacyTab />}
      {tab === "Account" && <AccountTab />}
    </div>
  );
}

function ProfileTab() {
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    bio: user?.bio || "",
    avatarEmoji: user?.avatarEmoji || "🙂",
    goals: user?.goals || "",
    weeklyHours: user?.weeklyHours || 3,
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.patch("/users/me", form);
      await refresh();
      push("Profile updated.", "success");
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't save profile.", "error");
    } finally {
      setSaving(false);
    }
  };

  const EMOJIS = ["🙂", "🎬", "🌮", "💻", "🎸", "🍰", "📷", "📚", "🎨", "🧘", "🏃", "🎮"];

  return (
    <div className="card max-w-xl space-y-4 p-6">
      <div>
        <label className="label">Avatar</label>
        <div className="flex flex-wrap gap-2">
          {EMOJIS.map((e) => (
            <button key={e} onClick={() => setForm({ ...form, avatarEmoji: e })} className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${form.avatarEmoji === e ? "bg-brand-100 ring-2 ring-brand-500 dark:bg-brand-500/20" : "bg-slate-100 dark:bg-slate-800"}`}>
              {e}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">First name</label>
        <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} maxLength={40} />
      </div>
      <div>
        <label className="label">Bio</label>
        <textarea className="input min-h-[80px] resize-none" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={280} placeholder="Tell other learners a bit about yourself" />
      </div>
      <div>
        <label className="label">Learning goals</label>
        <textarea className="input min-h-[80px] resize-none" value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} maxLength={500} />
      </div>
      <div>
        <label className="label">Hours per week: <span className="font-semibold text-brand-600 dark:text-brand-400">{form.weeklyHours}</span></label>
        <input type="range" min={1} max={20} value={form.weeklyHours} onChange={(e) => setForm({ ...form, weeklyHours: Number(e.target.value) })} className="w-full accent-brand-600" />
      </div>
      <button onClick={save} disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save changes"}</button>
    </div>
  );
}

const CATEGORIES: SkillCategory[] = ["TECHNOLOGY", "LANGUAGE", "MUSIC", "ART_DESIGN", "BUSINESS", "FITNESS_HEALTH", "COOKING", "WRITING", "ACADEMIC", "LIFESTYLE", "OTHER"];
const LEVELS: SkillLevel[] = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

function SkillsTab() {
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [teachInput, setTeachInput] = useState({ name: "", category: "OTHER" as SkillCategory, level: "INTERMEDIATE" as SkillLevel });
  const [learnInput, setLearnInput] = useState({ name: "", category: "OTHER" as SkillCategory, level: "BEGINNER" as SkillLevel });
  const { push } = useToast();

  const load = () => {
    api.get<{ skills: UserSkill[] }>("/skills/mine").then((r) => setSkills(r.skills)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const add = async (type: "TEACH" | "LEARN") => {
    const input = type === "TEACH" ? teachInput : learnInput;
    if (!input.name.trim()) return;
    try {
      await api.post("/skills/mine", { ...input, name: input.name.trim(), type });
      if (type === "TEACH") setTeachInput({ ...teachInput, name: "" });
      else setLearnInput({ ...learnInput, name: "" });
      load();
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't add skill.", "error");
    }
  };

  const remove = async (id: string) => {
    await api.delete(`/skills/mine/${id}`).catch(() => {});
    load();
  };

  if (loading) return <div className="card h-40 animate-pulse" />;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <SkillGroup
        title="Skills I can teach"
        type="TEACH"
        skills={skills.filter((s) => s.type === "TEACH")}
        input={teachInput}
        setInput={setTeachInput}
        onAdd={() => add("TEACH")}
        onRemove={remove}
      />
      <SkillGroup
        title="Skills I want to learn"
        type="LEARN"
        skills={skills.filter((s) => s.type === "LEARN")}
        input={learnInput}
        setInput={setLearnInput}
        onAdd={() => add("LEARN")}
        onRemove={remove}
      />
    </div>
  );
}

function SkillGroup({
  title, skills, input, setInput, onAdd, onRemove,
}: {
  title: string; type: "TEACH" | "LEARN"; skills: UserSkill[];
  input: { name: string; category: SkillCategory; level: SkillLevel };
  setInput: (v: { name: string; category: SkillCategory; level: SkillLevel }) => void;
  onAdd: () => void; onRemove: (id: string) => void;
}) {
  return (
    <div className="card p-5">
      <h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {skills.length === 0 && <p className="text-sm text-slate-400">None yet</p>}
        {skills.map((s) => (
          <span key={s.id} className="badge gap-1.5 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
            {s.skill.name} · {s.level.charAt(0) + s.level.slice(1).toLowerCase()}
            <button onClick={() => onRemove(s.id)}><X className="h-3 w-3" /></button>
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="input flex-1" placeholder="Skill name" value={input.name} onChange={(e) => setInput({ ...input, name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && onAdd()} />
        <select className="input sm:w-32" value={input.level} onChange={(e) => setInput({ ...input, level: e.target.value as SkillLevel })}>
          {LEVELS.map((l) => <option key={l} value={l}>{l.charAt(0) + l.slice(1).toLowerCase()}</option>)}
        </select>
        <select className="input sm:w-36" value={input.category} onChange={(e) => setInput({ ...input, category: e.target.value as SkillCategory })}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace("_", " ")}</option>)}
        </select>
        <button onClick={onAdd} className="btn-secondary shrink-0"><Plus className="h-4 w-4" /></button>
      </div>
    </div>
  );
}

const FORMATS: { value: LearningFormat; label: string; icon: typeof MessageCircle }[] = [
  { value: "CHAT", label: "Chat", icon: MessageCircle },
  { value: "VIDEO_CALL", label: "Video call", icon: Video },
  { value: "IN_PERSON", label: "In person", icon: MapPin },
  { value: "SHARED_PROJECT", label: "Shared project", icon: Users },
];

function PrivacyTab() {
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [formats, setFormats] = useState<LearningFormat[]>(user?.preferredFormats || []);
  const [allowInPerson, setAllowInPerson] = useState(user?.allowInPerson || false);
  const [showOnlineStatus, setShowOnlineStatus] = useState(user?.showOnlineStatus ?? true);
  const [discoverable, setDiscoverable] = useState(user?.discoverable ?? true);
  const [blocks, setBlocks] = useState<{ id: string; user: { id: string; firstName: string; avatarEmoji: string } }[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ blocks: typeof blocks }>("/safety/blocks").then((r) => setBlocks(r.blocks));
  }, []);

  const toggleFormat = (f: LearningFormat) => {
    if (f === "IN_PERSON" && user?.isMinor) return;
    setFormats((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]));
  };

  const save = async () => {
    setSaving(true);
    try {
      await api.patch("/users/me", { preferredFormats: formats, allowInPerson, showOnlineStatus, discoverable });
      await refresh();
      push("Privacy settings saved.", "success");
    } finally {
      setSaving(false);
    }
  };

  const unblock = async (userId: string) => {
    await api.delete(`/safety/blocks/${userId}`).catch(() => {});
    setBlocks((b) => b.filter((x) => x.user.id !== userId));
  };

  return (
    <div className="space-y-5">
      <div className="card max-w-xl space-y-5 p-6">
        {user?.isMinor && (
          <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            Stricter privacy defaults are applied automatically for accounts under 18 — in-person meetups are disabled.
          </p>
        )}
        <div>
          <label className="label">Preferred learning formats</label>
          <div className="grid grid-cols-2 gap-2">
            {FORMATS.map((f) => {
              const disabled = f.value === "IN_PERSON" && user?.isMinor;
              return (
                <button key={f.value} disabled={disabled} onClick={() => toggleFormat(f.value)} className={`flex items-center gap-2 rounded-xl border p-2.5 text-sm disabled:opacity-40 ${formats.includes(f.value) ? "border-brand-500 bg-brand-50 dark:bg-brand-500/10" : "border-slate-200 dark:border-slate-800"}`}>
                  <f.icon className="h-4 w-4" /> {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <ToggleRow label="Allow in-person meetups" desc={user?.isMinor ? "Disabled for accounts under 18" : "Show yourself as open to meeting locally"} checked={allowInPerson} disabled={!!user?.isMinor} onChange={setAllowInPerson} />
        <ToggleRow label="Show online status" desc="Let matches see when you're active" checked={showOnlineStatus} onChange={setShowOnlineStatus} />
        <ToggleRow label="Discoverable" desc="Appear in other users' Discover results and matches" checked={discoverable} onChange={setDiscoverable} />

        <button onClick={save} disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save privacy settings"}</button>
      </div>

      <div className="card max-w-xl p-6">
        <h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">Blocked users</h2>
        {blocks.length === 0 ? (
          <p className="text-sm text-slate-400">You haven't blocked anyone.</p>
        ) : (
          <div className="space-y-2">
            {blocks.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-2.5 dark:border-slate-800">
                <span className="flex items-center gap-2 text-sm"><span>{b.user.avatarEmoji}</span> {b.user.firstName}</span>
                <button onClick={() => unblock(b.user.id)} className="btn-ghost text-xs"><ShieldOff className="h-3.5 w-3.5" /> Unblock</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, checked, onChange, disabled }: { label: string; desc: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
      </div>
      <button
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-40 ${checked ? "bg-brand-600" : "bg-slate-200 dark:bg-slate-700"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${checked ? "left-5" : "left-0.5"}`} />
      </button>
    </div>
  );
}

function AccountTab() {
  const { user, logout } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [changing, setChanging] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const changePassword = async () => {
    setChanging(true);
    try {
      await api.post("/users/me/change-password", { currentPassword: current, newPassword: next });
      push("Password updated.", "success");
      setCurrent("");
      setNext("");
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't update password.", "error");
    } finally {
      setChanging(false);
    }
  };

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await api.delete("/users/me", { password: deletePassword });
      push("Your account has been deleted.", "success");
      await logout();
      navigate("/");
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't delete account.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-xl space-y-5">
      <div className="card space-y-4 p-6">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100">Change password</h2>
        <div>
          <label className="label">Current password</label>
          <input type="password" className="input" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </div>
        <div>
          <label className="label">New password</label>
          <input type="password" minLength={8} className="input" value={next} onChange={(e) => setNext(e.target.value)} />
        </div>
        <button onClick={changePassword} disabled={changing || !current || next.length < 8} className="btn-secondary">
          {changing ? "Updating..." : "Update password"}
        </button>
      </div>

      <div className="card space-y-3 border-rose-200 p-6 dark:border-rose-500/30">
        <h2 className="font-semibold text-rose-600 dark:text-rose-400">Delete account</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This permanently removes your profile, skills, and messages from view. This can't be undone.
        </p>
        {!showDelete ? (
          <button onClick={() => setShowDelete(true)} className="btn-danger"><Trash2 className="h-4 w-4" /> Delete my account</button>
        ) : (
          <div className="space-y-3">
            <input type="password" className="input" placeholder="Confirm your password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={deleteAccount} disabled={deleting || !deletePassword} className="btn-danger">
                {deleting ? "Deleting..." : "Confirm deletion"}
              </button>
              <button onClick={() => setShowDelete(false)} className="btn-ghost">Cancel</button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-slate-400">Signed in as {user?.email}</p>
    </div>
  );
}
