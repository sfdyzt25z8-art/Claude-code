import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import type { MatchCard } from "../types";
import { CompatibilityRing } from "../components/badges";
import Avatar from "../components/Avatar";
import Modal from "../components/Modal";
import ReportModal from "../components/ReportModal";
import { useToast } from "../store/toast";
import { Search, SlidersHorizontal, MessageCircle, X, Info, Flag, ShieldOff } from "lucide-react";

const CATEGORIES = ["", "TECHNOLOGY", "LANGUAGE", "MUSIC", "ART_DESIGN", "BUSINESS", "FITNESS_HEALTH", "COOKING", "WRITING", "ACADEMIC", "LIFESTYLE", "OTHER"];
const LEVELS = ["", "BEGINNER", "INTERMEDIATE", "ADVANCED"];
const FORMATS = ["", "CHAT", "VIDEO_CALL", "IN_PERSON", "SHARED_PROJECT"];

export default function Discover() {
  const [results, setResults] = useState<MatchCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("");
  const [format, setFormat] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selected, setSelected] = useState<MatchCard | null>(null);
  const { push } = useToast();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (level) params.set("level", level);
    if (format) params.set("format", format);
    api
      .get<{ results: MatchCard[] }>(`/discover?${params.toString()}`)
      .then((r) => setResults(r.results))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, category, level, format]);

  const connect = async (user: MatchCard) => {
    try {
      const r = await api.post<{ conversationId: string }>(`/matches/${user.id}/connect`);
      push(`You're connected with ${user.firstName}!`, "success");
      navigate(`/messages?c=${r.conversationId}`);
    } catch (e) {
      push(e instanceof ApiError ? e.message : "Couldn't connect right now.", "error");
    }
  };

  const dismiss = async (user: MatchCard) => {
    await api.post(`/matches/${user.id}/dismiss`).catch(() => {});
    setResults((rs) => rs.filter((r) => r.id !== user.id));
  };

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Discover learning partners</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Find people to swap skills with.</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search by name, skill, or goal..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button onClick={() => setShowFilters((s) => !s)} className={`btn-secondary shrink-0 ${showFilters ? "ring-2 ring-brand-500/30" : ""}`}>
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
          <FilterSelect label="Category" value={category} onChange={setCategory} options={CATEGORIES} />
          <FilterSelect label="Teaching level" value={level} onChange={setLevel} options={LEVELS} />
          <FilterSelect label="Format" value={format} onChange={setFormat} options={FORMATS} />
        </div>
      )}

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : results.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 p-12 text-center">
          <p className="text-slate-500 dark:text-slate-400">No learning partners found. Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((r) => (
            <div key={r.id} className="card flex flex-col p-5">
              <div className="flex items-start gap-3">
                <Avatar emoji={r.avatarEmoji} color={r.avatarColor} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-800 dark:text-slate-100">{r.firstName}</p>
                  <p className="truncate text-xs text-slate-400">@{r.username}</p>
                </div>
                <CompatibilityRing score={r.compatibility} />
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{r.bio || r.goals}</p>

              <div className="mt-3 space-y-1.5">
                <SkillRow label="Teaches" skills={r.teachSkills} />
                <SkillRow label="Wants to learn" skills={r.learnSkills} />
              </div>

              <button onClick={() => setSelected(r)} className="mt-3 flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400">
                <Info className="h-3.5 w-3.5" /> Why this match?
              </button>

              <div className="mt-4 flex gap-2">
                <button onClick={() => connect(r)} className="btn-primary flex-1 text-sm">
                  <MessageCircle className="h-4 w-4" /> Connect
                </button>
                <button onClick={() => dismiss(r)} className="btn-ghost text-sm" title="Not interested">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && <MatchDetailModal user={selected} onClose={() => setSelected(null)} onConnect={() => { connect(selected); setSelected(null); }} />}
    </div>
  );
}

function SkillRow({ label, skills }: { label: string; skills: { name: string; level: string }[] }) {
  if (skills.length === 0) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-1 text-xs">
      <span className="font-medium text-slate-400">{label}:</span>
      <span className="text-slate-600 dark:text-slate-300">
        {skills.slice(0, 3).map((s) => s.name).join(", ")}
      </span>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="label">{label}</label>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>{o ? o.replace("_", " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "Any"}</option>
        ))}
      </select>
    </div>
  );
}

function MatchDetailModal({ user, onClose, onConnect }: { user: MatchCard; onClose: () => void; onConnect: () => void }) {
  const { push } = useToast();
  const [showReport, setShowReport] = useState(false);

  const block = async () => {
    if (!confirm(`Block ${user.firstName}? They won't be able to contact you or appear in your matches.`)) return;
    await api.post(`/safety/blocks/${user.id}`).catch(() => {});
    push(`${user.firstName} has been blocked.`, "success");
    onClose();
  };

  return (
    <Modal title={`${user.compatibility}% match with ${user.firstName}`} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar emoji={user.avatarEmoji} color={user.avatarColor} size={56} />
          <div>
            <p className="font-semibold text-slate-800 dark:text-slate-100">{user.firstName}</p>
            <p className="text-xs text-slate-400">@{user.username} · {user.weeklyHours} hrs/week</p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Why you match</p>
          <ul className="space-y-1.5">
            {user.matchReasons.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" /> {r}
              </li>
            ))}
          </ul>
        </div>

        {user.goals && (
          <div>
            <p className="mb-1 text-sm font-semibold text-slate-700 dark:text-slate-200">Their goals</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{user.goals}</p>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button onClick={onConnect} className="btn-primary flex-1">
            <MessageCircle className="h-4 w-4" /> Connect & message
          </button>
        </div>
        <div className="flex justify-center gap-4 pt-1 text-xs text-slate-400">
          <button onClick={() => setShowReport(true)} className="flex items-center gap-1 hover:text-rose-500">
            <Flag className="h-3.5 w-3.5" /> Report
          </button>
          <button onClick={block} className="flex items-center gap-1 hover:text-rose-500">
            <ShieldOff className="h-3.5 w-3.5" /> Block
          </button>
        </div>
      </div>

      {showReport && <ReportModal userId={user.id} name={user.firstName} onClose={() => setShowReport(false)} />}
    </Modal>
  );
}
