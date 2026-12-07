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

export interface WeakUnitStat {
  courseId: string;
  courseName: string;
  unitId: string;
  unitTitle: string;
  accuracyPct: number;
  total: number;
}

/** Identifies units with lowest accuracy (< 80%) across exam attempts so the student can focus there. */
export function weakUnits(attempts: ExamAttempt[], courses: Course[], limit = 3): WeakUnitStat[] {
  const map = new Map<string, { courseId: string; unitId: string; correct: number; total: number }>();
  for (const a of attempts) {
    a.questions.forEach((q, i) => {
      if (!q.unitId) return;
      const ans = a.answers[i];
      if (ans === null || ans === undefined) return;
      const cur = map.get(q.unitId) ?? { courseId: q.courseId, unitId: q.unitId, correct: 0, total: 0 };
      cur.total += 1;
      if (ans === q.correctAnswer) cur.correct += 1;
      map.set(q.unitId, cur);
    });
  }
  const out: WeakUnitStat[] = [];
  for (const entry of map.values()) {
    const accuracyPct = Math.round((entry.correct / entry.total) * 100);
    if (accuracyPct >= 80) continue;
    const course = courses.find((c) => c.id === entry.courseId);
    const unit = course?.units.find((u) => u.id === entry.unitId);
    if (!course || !unit) continue;
    out.push({
      courseId: course.id,
      courseName: course.name,
      unitId: unit.id,
      unitTitle: unit.title,
      accuracyPct,
      total: entry.total,
    });
  }
  return out.sort((a, b) => a.accuracyPct - b.accuracyPct || b.total - a.total).slice(0, limit);
}

export interface HeatmapCell {
  date: DateKey;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** Daily activity intensity for the last `days` days ending `today` (oldest first). */
export function activityHeatmap(
  sessions: StudySession[],
  tasks: StudyTask[],
  today: DateKey,
  days = 84,
): HeatmapCell[] {
  const byDay = new Map<DateKey, number>();
  for (const s of sessions) byDay.set(s.date, (byDay.get(s.date) ?? 0) + s.minutes);
  for (const t of tasks) {
    if (t.done && t.doneAt) {
      const d = t.doneAt.slice(0, 10);
      if (!byDay.has(d)) byDay.set(d, t.minutes);
    }
  }
  const out: HeatmapCell[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    const minutes = byDay.get(date) ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      minutes === 0 ? 0 : minutes < 15 ? 1 : minutes < 30 ? 2 : minutes < 60 ? 3 : 4;
    out.push({ date, minutes, level });
  }
  return out;
}

export function todayQuestionCount(attempts: ExamAttempt[], today: DateKey): number {
  let total = 0;
  for (const a of attempts) {
    if (a.finishedAt.slice(0, 10) === today) {
      total += a.answers.filter((ans) => ans !== null && ans !== undefined).length;
    }
  }
  return total;
}
