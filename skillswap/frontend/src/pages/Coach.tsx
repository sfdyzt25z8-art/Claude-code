import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import type { AiMessage } from "../types";
import { useAuth } from "../store/auth";
import { Sparkles, Send, Info, Crown } from "lucide-react";

const SUGGESTIONS = [
  "Create a beginner learning plan for my top skill",
  "Break my goal into small weekly milestones",
  "Quiz me on what I've learned so far",
  "Suggest a small project I could build this week",
];

export default function Coach() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [demo, setDemo] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get<{ messages: AiMessage[]; aiConfigured: boolean }>("/coach").then((r) => {
      setMessages(r.messages);
      setDemo(!r.aiConfigured);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async (msg?: string) => {
    const body = (msg ?? text).trim();
    if (!body || sending) return;
    setText("");
    setSending(true);
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, role: "user", content: body, createdAt: new Date().toISOString() }]);
    try {
      const r = await api.post<{ message: AiMessage; demo: boolean }>("/coach/message", { message: body });
      setDemo(r.demo);
      setMessages((m) => [...m, r.message]);
    } catch (e) {
      setMessages((m) => [...m, { id: `err-${Date.now()}`, role: "assistant", content: e instanceof ApiError ? e.message : "Something went wrong. Try again.", createdAt: new Date().toISOString() }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="animate-fade-in flex h-[calc(100vh-140px)] flex-col md:h-[calc(100vh-96px)]">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-violet-600 text-white">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 dark:text-white">SkillCoach</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your AI learning coach</p>
          </div>
        </div>
        {user?.plan === "FREE" && (
          <Link to="/pro" className="badge bg-gradient-to-r from-amber-400 to-orange-500 text-white">
            <Crown className="h-3 w-3" /> Unlock unlimited
          </Link>
        )}
      </div>

      {demo && (
        <div className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Running in demo mode — set <code className="rounded bg-amber-100 px-1 dark:bg-amber-500/20">ANTHROPIC_API_KEY</code> on the backend to enable live AI coaching.
        </div>
      )}

      <div className="card flex flex-1 flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <Sparkles className="h-8 w-8 text-brand-300" />
              <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
                Ask SkillCoach for a learning roadmap, practice exercises, a quiz, or help breaking a big goal into small steps.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="btn-secondary text-xs">{s}</button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}>
                  <FormattedMessage text={m.content} />
                </div>
              </div>
            ))
          )}
          {sending && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-2xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
          <input
            className="input flex-1"
            placeholder="Ask SkillCoach anything..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            maxLength={2000}
          />
          <button onClick={() => send()} disabled={sending} className="btn-primary shrink-0">
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Renders **bold** markdown segments as <strong> - the only markdown SkillCoach replies use. */
function FormattedMessage({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}
