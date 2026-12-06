import type { Course, DateKey, StudyTask, TaskType } from '@/types/models';

import { dayRange } from './date';

export interface PlanInput {
  planId: string;
  today: DateKey;
  examDate: DateKey;
  dailyMinutes: number;
  courses: Course[];
  completedUnitIds: ReadonlySet<string>;
  /** Courses that have at least one flashcard; only those get card-review tasks. */
  coursesWithCards: ReadonlySet<string>;
  makeId: () => string;
}

export interface PlanResult {
  tasks: StudyTask[];
  /** True when pending units did not fit into the daily budget and some days run over. */
  overloaded: boolean;
  studyDays: number;
  reviewDays: number;
}

export class PlanError extends Error {
  constructor(public readonly code: 'examTooSoon' | 'noCourses') {
    super(code);
  }
}

const FLASHCARD_MIN = 10;
const REVIEW_MIN = 20;
const MOCK_EXAM_MAX = 45;

interface UnitBlock {
  courseId: string;
  unitId: string;
}

/** Round-robin over courses so consecutive days alternate subjects. */
function interleavePendingUnits(courses: Course[], completed: ReadonlySet<string>): UnitBlock[] {
  const queues = courses.map((c) =>
    [...c.units]
      .sort((a, b) => a.order - b.order)
      .filter((u) => !completed.has(u.id))
      .map((u) => ({ courseId: c.id, unitId: u.id })),
  );
  const out: UnitBlock[] = [];
  let added = true;
  for (let i = 0; added; i += 1) {
    added = false;
    for (const q of queues) {
      if (q[i]) {
        out.push(q[i]);
        added = true;
      }
    }
  }
  return out;
}

/**
 * Splits the pending units of the chosen courses across the days before the exam.
 * Each unit becomes a "read" task plus a "unit test" task on the same day. The last 1-2 days
 * before the exam are kept for a mock exam and card review.
 */
export function generatePlan(input: PlanInput): PlanResult {
  const { today, examDate, dailyMinutes, courses, makeId, planId } = input;
  if (courses.length === 0) throw new PlanError('noCourses');
  const days = dayRange(today, examDate);
  if (days.length === 0) throw new PlanError('examTooSoon');

  const reviewCount = days.length >= 7 ? 2 : days.length >= 3 ? 1 : 0;
  const studyDays = days.slice(0, days.length - reviewCount);
  const reviewDays = days.slice(days.length - reviewCount);

  const readMin = Math.min(25, Math.round(dailyMinutes * 0.6));
  const testMin = Math.max(5, Math.min(15, dailyMinutes - readMin));
  const blockMin = readMin + testMin;

  const tasks: StudyTask[] = [];
  const load = new Map<DateKey, number>();
  const unitDays = new Set<DateKey>();
  const push = (date: DateKey, type: TaskType, courseId: string, unitId: string | null, minutes: number) => {
    tasks.push({ id: makeId(), planId, date, type, courseId, unitId, minutes, done: false, doneAt: null });
    load.set(date, (load.get(date) ?? 0) + minutes);
  };
  const addBlock = (date: DateKey, block: UnitBlock) => {
    push(date, 'read', block.courseId, block.unitId, readMin);
    push(date, 'unitTest', block.courseId, block.unitId, testMin);
    unitDays.add(date);
  };

  const fillDays = studyDays.length > 0 ? studyDays : days;
  const blocks = interleavePendingUnits(courses, input.completedUnitIds);
  const overflow: UnitBlock[] = [];
  let dayIdx = 0;
  for (const block of blocks) {
    while (
      dayIdx < fillDays.length &&
      (load.get(fillDays[dayIdx]) ?? 0) > 0 &&
      (load.get(fillDays[dayIdx]) ?? 0) + blockMin > dailyMinutes
    ) {
      dayIdx += 1;
    }
    if (dayIdx >= fillDays.length) overflow.push(block);
    else addBlock(fillDays[dayIdx], block);
  }
  overflow.forEach((block, i) => addBlock(fillDays[i % fillDays.length], block));

  const cardCourses = courses.filter((c) => input.coursesWithCards.has(c.id)).map((c) => c.id);
  let rotate = 0;
  const nextCourse = (pool: string[]) => pool[rotate++ % pool.length];
  const allIds = courses.map((c) => c.id);

  for (const day of studyDays) {
    if (!unitDays.has(day)) push(day, 'review', nextCourse(allIds), null, Math.min(REVIEW_MIN, dailyMinutes));
    if (cardCourses.length && dailyMinutes - (load.get(day) ?? 0) >= FLASHCARD_MIN) {
      push(day, 'flashcards', nextCourse(cardCourses), null, FLASHCARD_MIN);
    }
  }
  for (const day of reviewDays) {
    push(day, 'mockExam', nextCourse(allIds), null, Math.min(MOCK_EXAM_MAX, dailyMinutes));
    if (cardCourses.length && dailyMinutes - (load.get(day) ?? 0) >= FLASHCARD_MIN) {
      push(day, 'flashcards', nextCourse(cardCourses), null, FLASHCARD_MIN);
    }
  }

  tasks.sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? -1 : 1));
  return {
    tasks,
    overloaded: overflow.length > 0,
    studyDays: studyDays.length,
    reviewDays: reviewDays.length,
  };
}
