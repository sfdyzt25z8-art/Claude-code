interface CoachContext {
  firstName: string;
  teachSkills: string[];
  learnSkills: string[];
  goals: string;
  weeklyHours: number;
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

const SYSTEM_PROMPT = (ctx: CoachContext) => `You are SkillCoach, the friendly AI learning coach inside SkillSwap, an app where people trade skills with each other instead of paying for lessons.
You're talking with ${ctx.firstName || "a learner"}.
They can teach: ${ctx.teachSkills.join(", ") || "(nothing listed yet)"}.
They want to learn: ${ctx.learnSkills.join(", ") || "(nothing listed yet)"}.
Their stated goals: ${ctx.goals || "(not specified)"}.
They can spend about ${ctx.weeklyHours} hours/week learning.

Help them by: creating step-by-step learning roadmaps, breaking skills into small achievable goals, suggesting concrete practice exercises, generating short quizzes, explaining difficult concepts simply, and suggesting small projects. Keep responses encouraging, concrete, and skimmable — use short paragraphs and bullet points. Keep replies under ~220 words unless asked for more detail.`;

export function isAiConfigured(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

export async function askSkillCoach(ctx: CoachContext, history: ChatTurn[]): Promise<{ reply: string; demo: boolean }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { reply: demoReply(ctx, history), demo: true };
  }

  try {
    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 700,
        system: SYSTEM_PROMPT(ctx),
        messages: history.map((h) => ({ role: h.role, content: h.content })),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error("SkillCoach AI call failed:", res.status, errText);
      return { reply: demoReply(ctx, history), demo: true };
    }

    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = data.content?.find((b) => b.type === "text")?.text?.trim();
    if (!text) return { reply: demoReply(ctx, history), demo: true };
    return { reply: text, demo: false };
  } catch (err) {
    console.error("SkillCoach AI call errored:", err);
    return { reply: demoReply(ctx, history), demo: true };
  }
}

/** Deterministic, useful fallback used whenever ANTHROPIC_API_KEY isn't configured. */
function demoReply(ctx: CoachContext, history: ChatTurn[]): string {
  const lastUserMsg = [...history].reverse().find((h) => h.role === "user")?.content?.trim() || "";
  const topic = extractTopic(lastUserMsg) || ctx.learnSkills[0] || "your next skill";

  if (/quiz/i.test(lastUserMsg)) {
    return `📝 Quick self-check quiz on **${topic}** (demo mode — no AI key configured):\n\n1. What's one real-world situation where you'd use ${topic}?\n2. Name a beginner mistake people make with ${topic}.\n3. What's a 30-minute exercise you could do today to practice ${topic}?\n\nTry answering these out loud or in a note — writing it down cements it far better than just reading.`;
  }

  if (/project/i.test(lastUserMsg)) {
    return `🚀 Project idea for **${topic}** (demo mode):\n\n- **Starter project:** pick one small, real thing you'd actually use and rebuild/recreate it using only what you know so far.\n- **Stretch goal:** add one feature that forces you to learn something new along the way.\n- **Share it:** bring it to your next SkillSwap session so your learning partner can give feedback.\n\nSmall finished projects beat big unfinished ones — keep the scope tiny.`;
  }

  return `Here's a beginner-friendly roadmap for **${topic}** (demo mode — add an ANTHROPIC_API_KEY to unlock live AI coaching):\n\n1. **Week 1 — Foundations:** Learn the core vocabulary and tools of ${topic}. Spend ~30 min/day just getting familiar.\n2. **Week 2 — Small reps:** Do 3-4 tiny, low-stakes exercises. Aim for "done" over "perfect."\n3. **Week 3 — Real practice:** Apply ${topic} to something you actually care about — a real project, not a tutorial.\n4. **Week 4 — Teach it back:** Explain what you learned to your SkillSwap partner. Teaching exposes the gaps fastest.\n\nWith ~${ctx.weeklyHours} hrs/week, that's a realistic month-one plan. Want me to turn any week into a checklist, or quiz you on what you've learned so far?`;
}

function extractTopic(msg: string): string | null {
  const m = msg.match(/learn(?:ing)?\s+(?:about\s+)?([a-zA-Z0-9 +#.]{2,40})/i);
  if (m) return m[1].trim().replace(/[.?!]$/, "");
  return null;
}
