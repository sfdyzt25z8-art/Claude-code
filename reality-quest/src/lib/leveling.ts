/**
 * XP/level curve. Levels 1-5 match the spec exactly; beyond that the
 * increment between levels keeps growing so higher levels take
 * proportionally longer, without ever needing an unbounded lookup table.
 */
const BASE_THRESHOLDS = [0, 500, 1200, 2000, 3000];
const MAX_LEVEL = 60;

const XP_THRESHOLDS: number[] = (() => {
  const table = [...BASE_THRESHOLDS];
  for (let level = table.length + 1; level <= MAX_LEVEL; level++) {
    const increment = 1000 + (level - 5) * 200;
    table.push(table[table.length - 1] + increment);
  }
  return table;
})();

export const DIFFICULTY_XP: Record<string, number> = {
  easy: 50,
  medium: 100,
  hard: 200,
  epic: 350,
};

export const DIFFICULTY_COINS: Record<string, number> = {
  easy: 10,
  medium: 25,
  hard: 50,
  epic: 100,
};

export const LEVEL_UP_BONUS_COINS = 25;

export function xpForLevel(level: number): number {
  const index = Math.min(Math.max(level, 1), XP_THRESHOLDS.length) - 1;
  return XP_THRESHOLDS[index];
}

export function levelForXp(totalXp: number): number {
  let level = 1;
  for (let i = 0; i < XP_THRESHOLDS.length; i++) {
    if (totalXp >= XP_THRESHOLDS[i]) level = i + 1;
    else break;
  }
  return Math.min(level, MAX_LEVEL);
}

export interface LevelProgress {
  level: number;
  currentLevelFloor: number;
  nextLevelCeiling: number;
  xpIntoLevel: number;
  xpNeededForLevel: number;
  percent: number;
  isMaxLevel: boolean;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  const level = levelForXp(totalXp);
  const isMaxLevel = level >= MAX_LEVEL;
  const currentLevelFloor = xpForLevel(level);
  const nextLevelCeiling = isMaxLevel ? currentLevelFloor : xpForLevel(level + 1);
  const xpIntoLevel = totalXp - currentLevelFloor;
  const xpNeededForLevel = Math.max(nextLevelCeiling - currentLevelFloor, 1);
  const percent = isMaxLevel ? 100 : Math.min(100, Math.round((xpIntoLevel / xpNeededForLevel) * 100));
  return { level, currentLevelFloor, nextLevelCeiling, xpIntoLevel, xpNeededForLevel, percent, isMaxLevel };
}

export function coinsForDifficulty(difficulty: string): number {
  return DIFFICULTY_COINS[difficulty] ?? 10;
}

export function suggestedXpForDifficulty(difficulty: string): number {
  return DIFFICULTY_XP[difficulty] ?? 50;
}
