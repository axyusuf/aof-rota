import type { Course, DateKey, ExamAttempt, StudySession, StudyTask } from '@/types/models';

import { addDays } from './date';

export function minutesOn(sessions: StudySession[], day: DateKey): number {
  let total = 0;
  for (const s of sessions) if (s.date === day) total += s.minutes;
  return total;
}

/** Minutes per day for the `days` days ending today (oldest first). */
export function minutesByDay(
  sessions: StudySession[],
  today: DateKey,
  days = 7,
): { date: DateKey; minutes: number }[] {
  const totals = new Map<DateKey, number>();
  for (const s of sessions) totals.set(s.date, (totals.get(s.date) ?? 0) + s.minutes);
  const out: { date: DateKey; minutes: number }[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    out.push({ date, minutes: totals.get(date) ?? 0 });
  }
  return out;
}

export function activeDays(sessions: StudySession[], tasks: StudyTask[]): Set<DateKey> {
  const days = new Set<DateKey>();
  for (const s of sessions) if (s.minutes > 0) days.add(s.date);
  for (const t of tasks) if (t.done && t.doneAt) days.add(t.doneAt.slice(0, 10));
  return days;
}

export function courseProgress(course: Course, completed: Record<string, string>): number {
  if (course.units.length === 0) return 0;
  const done = course.units.filter((u) => completed[u.id]).length;
  return Math.round((done / course.units.length) * 100);
}

export interface ExamTotals {
  attempts: number;
  questions: number;
  correct: number;
  /** 0-100 over all answered and unanswered questions. */
  accuracy: number;
}

export function examTotals(attempts: ExamAttempt[]): ExamTotals {
  let questions = 0;
  let correct = 0;
  for (const a of attempts) {
    questions += a.questions.length;
    correct += a.correct;
  }
  return {
    attempts: attempts.length,
    questions,
    correct,
    accuracy: questions ? Math.round((correct / questions) * 100) : 0,
  };
}

/** Average score of the latest `n` attempts, or null when there are none. */
export function recentAverage(attempts: ExamAttempt[], n = 3): number | null {
  const latest = [...attempts].sort((a, b) => (a.finishedAt < b.finishedAt ? 1 : -1)).slice(0, n);
  if (!latest.length) return null;
  return Math.round(latest.reduce((sum, a) => sum + a.scorePct, 0) / latest.length);
}
