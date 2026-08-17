import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Conversation, Message } from "../types";
import Avatar from "../components/Avatar";
import ReportModal from "../components/ReportModal";
import { useToast } from "../store/toast";
import { Send, MoreVertical, ShieldOff, Flag, Trash2, ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Messages() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [params, setParams] = useSearchParams();
  const activeId = params.get("c");
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUser, setOtherUser] = useState<Conversation["otherUser"] | null>(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const { push } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadConversations = () => {
    api.get<{ conversations: Conversation[] }>("/conversations").then((r) => {
      setConversations(r.conversations);
      if (!activeId && r.conversations[0]) setParams({ c: r.conversations[0].id });
    }).finally(() => setLoading(false));
  };

  useEffect(loadConversations, []);

  useEffect(() => {
    if (!activeId) return;
    api.get<{ conversation: { otherUser: Conversation["otherUser"] }; messages: Message[] }>(`/conversations/${activeId}/messages`).then((r) => {
      setMessages(r.messages);
      setOtherUser(r.conversation.otherUser);
    });
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!text.trim() || !activeId) return;
    const body = text.trim();
    setText("");
    try {
      const r = await api.post<{ message: Message }>(`/conversations/${activeId}/messages`, { body });
      setMessages((m) => [...m, r.message]);
      loadConversations();
    } catch {
      push("Message failed to send.", "error");
    }
  };

  const deleteConversation = async () => {
    if (!activeId || !confirm("Delete this conversation? This only removes it from your view.")) return;
    await api.delete(`/conversations/${activeId}`).catch(() => {});
    setParams({});
    setShowMenu(false);
    loadConversations();
  };

  const blockUser = async () => {
    if (!otherUser || !confirm(`Block ${otherUser.firstName}? They won't be able to message you.`)) return;
    await api.post(`/safety/blocks/${otherUser.id}`).catch(() => {});
    push(`${otherUser.firstName} has been blocked.`, "success");
    setShowMenu(false);
    setParams({});
    loadConversations();
  };

  const activeConv = conversations.find((c) => c.id === activeId);

  return (
    <div className="animate-fade-in card grid h-[calc(100vh-140px)] grid-cols-1 overflow-hidden md:h-[calc(100vh-96px)] md:grid-cols-[280px_1fr]">
      {/* Conversation list */}
      <div className={`flex-col overflow-y-auto border-r border-slate-100 dark:border-slate-800 ${activeId ? "hidden md:flex" : "flex"}`}>
        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <h1 className="font-semibold text-slate-800 dark:text-slate-100">Messages</h1>
        </div>
        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        ) : conversations.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-400">No conversations yet. Connect with a match to start chatting.</p>
        ) : (
          conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => setParams({ c: c.id })}
              className={`flex w-full items-center gap-3 border-b border-slate-50 p-3.5 text-left transition dark:border-slate-800/50 ${c.id === activeId ? "bg-brand-50 dark:bg-brand-500/10" : "hover:bg-slate-50 dark:hover:bg-slate-800/50"}`}
            >
              <Avatar emoji={c.otherUser.avatarEmoji} color={c.otherUser.avatarColor} size={40} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{c.otherUser.firstName}</p>
                  {c.unreadCount > 0 && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{c.lastMessage?.body || "Say hello!"}</p>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Chat pane */}
      <div className={`flex-col ${activeId ? "flex" : "hidden md:flex"}`}>
        {!activeConv || !otherUser ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-400">Select a conversation</div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-slate-100 p-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <button onClick={() => setParams({})} className="rounded-full p-1 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <Avatar emoji={otherUser.avatarEmoji} color={otherUser.avatarColor} size={36} />
                <p className="font-medium text-slate-800 dark:text-slate-100">{otherUser.firstName}</p>
              </div>
              <div className="relative">
                <button onClick={() => setShowMenu((s) => !s)} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <MoreVertical className="h-4 w-4" />
                </button>
                {showMenu && (
                  <div className="absolute right-0 z-10 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-card-hover dark:border-slate-800 dark:bg-slate-900">
                    <button onClick={() => { setShowReport(true); setShowMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
                      <Flag className="h-4 w-4" /> Report user
                    </button>
                    <button onClick={blockUser} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                      <ShieldOff className="h-4 w-4" /> Block user
                    </button>
                    <button onClick={deleteConversation} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10">
                      <Trash2 className="h-4 w-4" /> Delete conversation
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto p-4">
              {messages.map((m) => {
                const mine = m.senderId !== otherUser.id;
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"}`}>
                      <p>{m.body}</p>
                      <p className={`mt-0.5 text-[10px] ${mine ? "text-brand-100" : "text-slate-400"}`}>{formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
              <input
                className="input flex-1"
                placeholder="Type a message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                maxLength={4000}
              />
              <button onClick={send} className="btn-primary shrink-0">
                <Send className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>

      {showReport && otherUser && <ReportModal userId={otherUser.id} name={otherUser.firstName} onClose={() => setShowReport(false)} />}
    </div>
  );
}
