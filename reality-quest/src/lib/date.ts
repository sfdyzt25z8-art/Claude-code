/** Date helpers. All "date-only" values are ISO strings in the form yyyy-mm-dd,
 * interpreted in the user's local timezone. */

export function todayISODate(): string {
  return toISODate(new Date());
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(value: string | undefined | null): Date | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function isValidISODate(value: string | undefined | null): boolean {
  return parseISODate(value) !== null;
}

export function daysBetween(a: string, b: string): number | null {
  const dateA = parseISODate(a);
  const dateB = parseISODate(b);
  if (!dateA || !dateB) return null;
  return Math.round((dateB.getTime() - dateA.getTime()) / 86_400_000);
}

export function addDaysISO(isoDate: string, days: number): string {
  const date = parseISODate(isoDate) ?? new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function formatFriendlyDate(isoDate: string | undefined): string {
  const date = parseISODate(isoDate);
  if (!date) return '';
  const today = parseISODate(todayISODate())!;
  const diffDays = Math.round((date.getTime() - today.getTime()) / 86_400_000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}

export function isOverdue(isoDate: string | undefined, status: 'active' | 'completed'): boolean {
  if (!isoDate || status === 'completed') return false;
  const date = parseISODate(isoDate);
  if (!date) return false;
  const today = parseISODate(todayISODate())!;
  return date.getTime() < today.getTime();
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 5) return 'Good night';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatFullDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
