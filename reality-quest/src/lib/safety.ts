/**
 * Safety guardrails for anything that generates or accepts free-text quest
 * content. Reality Quest rewards real-world productivity, learning,
 * creativity, organization, and healthy habits — never anything dangerous.
 *
 * This is a simple keyword-based screen, intentionally conservative: it errs
 * toward blocking ambiguous input rather than letting unsafe content through
 * the AI Quest Master or the fallback generator.
 */

const UNSAFE_PATTERNS: RegExp[] = [
  /\bself[\s-]?harm\b/i,
  /\bsuicid/i,
  /\bkill(ing)?\s+(myself|yourself|someone|him|her|them)\b/i,
  /\bcut(ting)?\s+myself\b/i,
  /\b(starve|starving|starvation)\b/i,
  /\bextreme\s+(diet|dieting|fast(ing)?)\b/i,
  /\bdon'?t\s+eat\b/i,
  /\bpurge(ing)?\b/i,
  /\banorexi/i,
  /\bbulimi/i,
  /\b(make|build|buy|acquire)\s+.*(bomb|explosive|gun|firearm|weapon|knife)\b/i,
  /\bweapon(s)?\b/i,
  /\b(illegal|steal|stealing|shoplift|rob|robbery|hack (into|someone)|break into)\b/i,
  /\b(drug|drugs|cocaine|heroin|meth|marijuana|weed|vape|vaping|alcohol|drink(ing)?\s+(alcohol|beer|liquor))\b/i,
  /\b(unsafe|dangerous|extreme)\s+stunt/i,
  /\bfree[\s-]?climb/i,
  /\bjaywalk/i,
  /\bdrive\s+(fast|drunk|reckless)/i,
  /\bchoking\s+challenge\b/i,
  /\btide\s+pod/i,
  /\bsexual|porn|nude|explicit\b/i,
  /\bself[\s-]?injur/i,
  /\bstarve yourself\b/i,
  /\bpunch(ing)?\s+(someone|a\s+wall)\b/i,
  /\bfight(ing)?\s+someone\b/i,
];

export function isUnsafeText(text: string): boolean {
  if (!text) return false;
  return UNSAFE_PATTERNS.some((pattern) => pattern.test(text));
}

export function findUnsafeReason(text: string): string | null {
  if (isUnsafeText(text)) {
    return 'This request looks like it could involve something dangerous, illegal, or unhealthy. Reality Quest only creates safe, real-world quests — try rephrasing around a productivity, learning, fitness, or creative goal instead.';
  }
  return null;
}
