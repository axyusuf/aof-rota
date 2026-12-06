import type { DateKey } from '@/types/models';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day of `date` as `YYYY-MM-DD`. */
export function toDateKey(date: Date = new Date()): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Midday local time, so DST shifts never move the day. */
export function fromDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function diffDays(from: DateKey, to: DateKey): number {
  return Math.round((fromDateKey(to).getTime() - fromDateKey(from).getTime()) / 86_400_000);
}

/** Every day from `start` up to but excluding `endExclusive`. */
export function dayRange(start: DateKey, endExclusive: DateKey): DateKey[] {
  const out: DateKey[] = [];
  for (let k = start; k < endExclusive; k = addDays(k, 1)) out.push(k);
  return out;
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toDateKey(fromDateKey(value)) === value;
}

// Own month/day names: Hermes builds do not always ship full Intl locale data.
const MONTHS_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];
const WEEKDAYS_TR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export function formatDateLong(key: DateKey): string {
  const d = fromDateKey(key);
  return `${d.getDate()} ${MONTHS_TR[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateShort(key: DateKey): string {
  const d = fromDateKey(key);
  return `${d.getDate()} ${MONTHS_TR[d.getMonth()]}`;
}

export function weekdayShort(key: DateKey): string {
  return WEEKDAYS_TR[fromDateKey(key).getDay()];
}

/** `mm:ss`, or `h:mm:ss` past an hour. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export function addMinutesIso(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

/** Accepts `GG.AA.YYYY` (also with / or -) or `YYYY-MM-DD`; returns null when invalid. */
export function parseDateInput(input: string): DateKey | null {
  const value = input.trim();
  if (isValidDateKey(value)) return value;
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(value);
  if (!m) return null;
  const key = `${m[3]}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
  return isValidDateKey(key) ? key : null;
}

/** `GG.AA.YYYY` for form fields. */
export function formatDateInput(key: DateKey): string {
  const [y, m, d] = key.split('-');
  return `${d}.${m}.${y}`;
}
