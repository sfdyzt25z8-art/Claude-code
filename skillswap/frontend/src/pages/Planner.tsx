import { useEffect, useMemo, useState } from "react";
import { api, ApiError } from "../lib/api";
import type { LearningSession, UserSkill } from "../types";
import { useToast } from "../store/toast";
import Modal from "../components/Modal";
import { Plus, Clock, MapPin, Video, CheckCircle2, Trash2, StickyNote, Repeat } from "lucide-react";
import { format, isSameDay, startOfWeek, addDays, isPast } from "date-fns";

export default function Planner() {
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [notesFor, setNotesFor] = useState<LearningSession | null>(null);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const { push } = useToast();

  const load = () => {
    setLoading(true);
    api.get<{ sessions: LearningSession[] }>("/sessions").then((r) => setSessions(r.sessions)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const complete = async (s: LearningSession) => {
    await api.patch(`/sessions/${s.id}`, { status: "COMPLETED" }).catch((e) => push(e instanceof ApiError ? e.message : "Couldn't update session.", "error"));
    push("Marked as completed — nice work! 🎉", "success");
    load();
  };

  const cancel = async (s: LearningSession) => {
    if (!confirm("Cancel this session?")) return;
    await api.delete(`/sessions/${s.id}`).catch(() => {});
    load();
  };

  const upcoming = sessions.filter((s) => s.status === "SCHEDULED");
  const past = sessions.filter((s) => s.status !== "SCHEDULED");

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Learning planner</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Schedule sessions, practice, and goals.</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> New session
        </button>
      </div>

      {/* Week strip */}
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => setWeekStart(addDays(weekStart, -7))} className="btn-ghost text-xs">← Prev</button>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}</p>
          <button onClick={() => setWeekStart(addDays(weekStart, 7))} className="btn-ghost text-xs">Next →</button>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const daySessions = sessions.filter((s) => isSameDay(new Date(s.scheduledAt), day));
            return (
              <div key={day.toISOString()} className={`rounded-xl border p-2 text-center ${isSameDay(day, new Date()) ? "border-brand-400 bg-brand-50 dark:bg-brand-500/10" : "border-slate-100 dark:border-slate-800"}`}>
                <p className="text-[10px] font-semibold uppercase text-slate-400">{format(day, "EEE")}</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{format(day, "d")}</p>
                <div className="mt-1 flex flex-col items-center gap-0.5">
                  {daySessions.slice(0, 3).map((s) => (
                    <div key={s.id} className={`h-1.5 w-1.5 rounded-full ${s.status === "COMPLETED" ? "bg-emerald-500" : "bg-brand-500"}`} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : (
        <>
          <section>
            <h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">Upcoming ({upcoming.length})</h2>
            {upcoming.length === 0 ? (
              <p className="card p-6 text-center text-sm text-slate-400">No upcoming sessions. Schedule one to get started.</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map((s) => (
                  <SessionCard key={s.id} session={s} onComplete={() => complete(s)} onCancel={() => cancel(s)} onNotes={() => setNotesFor(s)} />
                ))}
              </div>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="mb-3 font-semibold text-slate-800 dark:text-slate-100">Past</h2>
              <div className="space-y-3">
                {past.map((s) => (
                  <SessionCard key={s.id} session={s} onComplete={() => complete(s)} onCancel={() => cancel(s)} onNotes={() => setNotesFor(s)} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {showCreate && <CreateSessionModal onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); load(); }} />}
      {notesFor && <NotesModal session={notesFor} onClose={() => setNotesFor(null)} />}
    </div>
  );
}

function SessionCard({ session, onComplete, onCancel, onNotes }: { session: LearningSession; onComplete: () => void; onCancel: () => void; onNotes: () => void }) {
  const date = new Date(session.scheduledAt);
  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
        <span className="text-[10px] font-semibold uppercase">{format(date, "MMM")}</span>
        <span className="text-lg font-bold leading-none">{format(date, "d")}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium text-slate-800 dark:text-slate-100">{session.topic}</p>
          {session.status === "COMPLETED" && <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">Completed</span>}
          {session.status === "CANCELLED" && <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-800">Cancelled</span>}
          {session.recurrence !== "NONE" && <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-800"><Repeat className="h-3 w-3" /> {session.recurrence.toLowerCase()}</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {format(date, "h:mm a")} · {session.durationMinutes}m</span>
          <span className="flex items-center gap-1">{session.format === "ONLINE" ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />} {session.format === "ONLINE" ? "Online" : "In person"}</span>
          <span>{session.skill.name}</span>
          {session.partnerName && <span>with {session.partnerName}</span>}
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <button onClick={onNotes} className="btn-ghost text-xs" title="Private notes">
          <StickyNote className="h-4 w-4" />
        </button>
        {session.status === "SCHEDULED" && isPast(date) && (
          <button onClick={onComplete} className="btn-secondary text-xs">
            <CheckCircle2 className="h-4 w-4" /> Complete
          </button>
        )}
        {session.status === "SCHEDULED" && (
          <button onClick={onCancel} className="btn-ghost text-xs text-rose-500">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function CreateSessionModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { push } = useToast();
  const [skills, setSkills] = useState<UserSkill[]>([]);
  const [form, setForm] = useState({
    skillName: "",
    topic: "",
    date: format(new Date(Date.now() + 86400000), "yyyy-MM-dd"),
    time: "18:00",
    durationMinutes: 30,
    format: "ONLINE" as "ONLINE" | "IN_PERSON",
    goals: "",
    recurrence: "NONE" as "NONE" | "WEEKLY" | "BIWEEKLY",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ skills: UserSkill[] }>("/skills/mine").then((r) => {
      setSkills(r.skills);
      if (r.skills[0]) setForm((f) => ({ ...f, skillName: r.skills[0].skill.name }));
    });
  }, []);

  const submit = async () => {
    if (!form.skillName || !form.topic) return push("Please fill in a skill and topic.", "error");
    setSaving(true);
    try {
      const scheduledAt = new Date(`${form.date}T${form.time}:00`).toISOString();
      await api.post("/sessions", {
        skillName: form.skillName,
        topic: form.topic,
        scheduledAt,
        durationMinutes: form.durationMinutes,
        format: form.format,
        goals: form.goals,
        recurrence: form.recurrence,
        recurrenceEndDate: form.recurrence !== "NONE" ? new Date(Date.now() + 90 * 86400000).toISOString() : undefined,
      });
      push("Session scheduled!", "success");
      onCreated();
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't schedule session.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Schedule a learning session" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="label">Skill</label>
          <input list="my-skills" className="input" value={form.skillName} onChange={(e) => setForm({ ...form, skillName: e.target.value })} placeholder="e.g. Spanish" />
          <datalist id="my-skills">
            {skills.map((s) => <option key={s.id} value={s.skill.name} />)}
          </datalist>
        </div>
        <div>
          <label className="label">Topic</label>
          <input className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="e.g. Ordering food in Spanish" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Date</label>
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="label">Time</label>
            <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Duration (min)</label>
            <input type="number" min={10} max={480} step={5} className="input" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label">Format</label>
            <select className="input" value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value as "ONLINE" | "IN_PERSON" })}>
              <option value="ONLINE">Online</option>
              <option value="IN_PERSON">In person</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label">Recurrence</label>
          <select className="input" value={form.recurrence} onChange={(e) => setForm({ ...form, recurrence: e.target.value as "NONE" | "WEEKLY" | "BIWEEKLY" })}>
            <option value="NONE">One-time</option>
            <option value="WEEKLY">Weekly for 3 months</option>
            <option value="BIWEEKLY">Every 2 weeks for 3 months</option>
          </select>
        </div>
        <div>
          <label className="label">Learning goals for this session (optional)</label>
          <textarea className="input min-h-[70px] resize-none" value={form.goals} onChange={(e) => setForm({ ...form, goals: e.target.value })} />
        </div>
        <button onClick={submit} disabled={saving} className="btn-primary w-full">
          {saving ? "Scheduling..." : "Schedule session"}
        </button>
      </div>
    </Modal>
  );
}

function NotesModal({ session, onClose }: { session: LearningSession; onClose: () => void }) {
  const { push } = useToast();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<{ note: { content: string } | null }>(`/sessions/${session.id}/notes`).then((r) => setContent(r.note?.content || "")).finally(() => setLoading(false));
  }, [session.id]);

  const save = async () => {
    setSaving(true);
    try {
      await api.put(`/sessions/${session.id}/notes`, { content });
      push("Notes saved.", "success");
      onClose();
    } catch {
      push("Couldn't save notes.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={`Private notes: ${session.topic}`} onClose={onClose}>
      <p className="mb-3 text-xs text-slate-400">Only visible to you — not shared with your learning partner.</p>
      {loading ? (
        <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      ) : (
        <textarea className="input min-h-[140px] resize-none" value={content} onChange={(e) => setContent(e.target.value)} placeholder="What did you learn? What should you practice next?" maxLength={2000} />
      )}
      <button onClick={save} disabled={saving || loading} className="btn-primary mt-4 w-full">
        {saving ? "Saving..." : "Save notes"}
      </button>
    </Modal>
  );
}
