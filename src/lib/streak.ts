import type { DateKey } from '@/types/models';

import { addDays } from './date';

export interface StreakInfo {
  /** Consecutive active days ending today, or ending yesterday if today has no activity yet. */
  current: number;
  best: number;
  activeToday: boolean;
}

export function computeStreak(activeDays: Iterable<DateKey>, today: DateKey): StreakInfo {
  const days = new Set(activeDays);
  const activeToday = days.has(today);

  let current = 0;
  let cursor = activeToday ? today : addDays(today, -1);
  while (days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let best = 0;
  let run = 0;
  let prev: DateKey | null = null;
  for (const day of [...days].sort()) {
    run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }

  return { current, best: Math.max(best, current), activeToday };
}
