/**
 * Quest Master — the AI-powered quest generator.
 *
 * This module is the single integration point for AI-generated quests. When
 * `VITE_AI_API_KEY` is set, `generateQuestsWithAI` calls out to a real AI
 * provider (Anthropic Claude, by default). Without a key — the default,
 * out-of-the-box state — it falls back to `generateFallbackQuests`, a local
 * template-based generator that needs zero configuration.
 *
 * Every quest, from either path, is passed through the safety filter before
 * being handed back to the caller. AI output is also validated/coerced so a
 * malformed or partial response never crashes the UI.
 */
import type { Difficulty, QuestCategory, QuestPreset } from '@/types';
import { findUnsafeReason, isUnsafeText } from '@/lib/safety';
import { generateFallbackQuests } from '@/lib/questTemplates';
import { suggestedXpForDifficulty } from '@/lib/leveling';

const apiKey = import.meta.env.VITE_AI_API_KEY as string | undefined;
const apiModel = (import.meta.env.VITE_AI_MODEL as string | undefined) ?? 'claude-sonnet-5';

const VALID_DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'epic'];
const VALID_CATEGORIES: QuestCategory[] = ['school', 'fitness', 'creativity', 'organization', 'personal', 'other'];

export function isAIProviderConfigured(): boolean {
  return Boolean(apiKey && apiKey.trim().length > 0);
}

export interface QuestMasterResult {
  quests: QuestPreset[];
  usedAI: boolean;
  blockedReason: string | null;
}

export async function generateQuestsWithAI(input: string, count = 3): Promise<QuestMasterResult> {
  const trimmed = input.trim();
  if (!trimmed) {
    return { quests: [], usedAI: false, blockedReason: 'Tell Quest Master what you want to accomplish first.' };
  }

  const blockedReason = findUnsafeReason(trimmed);
  if (blockedReason) {
    return { quests: [], usedAI: false, blockedReason };
  }

  if (isAIProviderConfigured()) {
    try {
      const quests = await callAIProvider(trimmed, count);
      const safeQuests = quests.filter((q) => !isUnsafeText(`${q.title} ${q.description}`));
      if (safeQuests.length > 0) {
        return { quests: safeQuests, usedAI: true, blockedReason: null };
      }
    } catch (error) {
      console.warn('[questMaster] Provider call failed, using local fallback.', error);
    }
  }

  const fallback = generateFallbackQuests(trimmed, count);
  return { quests: fallback, usedAI: false, blockedReason: null };
}

async function callAIProvider(goal: string, count: number): Promise<QuestPreset[]> {
  const systemPrompt = [
    'You are Quest Master inside Reality Quest, a gamified productivity app.',
    'Turn the user\'s real-life goal into a short numbered list of safe, realistic, achievable quests.',
    `Return exactly ${count} quests as a JSON array, and nothing else (no markdown fences, no commentary).`,
    'Each item must be an object with keys: title (string, <= 8 words), description (string, one sentence),',
    'difficulty (one of "easy", "medium", "hard", "epic"), category (one of "school", "fitness", "creativity", "organization", "personal", "other").',
    'Never suggest anything dangerous, illegal, self-harmful, sexual, or related to weapons, drugs, or extreme/unsafe physical challenges.',
    'Keep every quest healthy, positive, and realistic for one person to do on their own.',
  ].join(' ');

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey ?? '',
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: apiModel,
      max_tokens: 600,
      system: systemPrompt,
      messages: [{ role: 'user', content: goal }],
    }),
  });

  if (!response.ok) {
    throw new Error(`AI provider responded with ${response.status}`);
  }

  const data = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = data.content?.find((block) => block.type === 'text')?.text;
  if (!text) throw new Error('AI provider returned an empty response');

  return parseQuestsFromText(text);
}

function parseQuestsFromText(text: string): QuestPreset[] {
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('AI response did not contain a JSON array');
  const raw = JSON.parse(jsonMatch[0]) as unknown[];

  return raw
    .map((item): QuestPreset | null => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const title = typeof obj.title === 'string' ? obj.title.slice(0, 80) : null;
      const description = typeof obj.description === 'string' ? obj.description.slice(0, 240) : '';
      const difficulty = VALID_DIFFICULTIES.includes(obj.difficulty as Difficulty)
        ? (obj.difficulty as Difficulty)
        : 'medium';
      const category = VALID_CATEGORIES.includes(obj.category as QuestCategory)
        ? (obj.category as QuestCategory)
        : 'other';
      if (!title) return null;
      return { title, description, difficulty, category, xpReward: suggestedXpForDifficulty(difficulty) };
    })
    .filter((q): q is QuestPreset => q !== null);
}
