import { buildDemoCourses } from '@/data/demo/courses';
import { addDays } from '@/lib/date';
import { generatePlan, PlanError, type PlanInput } from '@/lib/planGenerator';

const today = '2026-12-06';
let n = 0;
const base = (overrides: Partial<PlanInput> = {}): PlanInput => ({
  planId: 'p1',
  today,
  examDate: addDays(today, 14),
  dailyMinutes: 60,
  courses: buildDemoCourses(),
  completedUnitIds: new Set(),
  coursesWithCards: new Set(['demo-tbt', 'demo-iktisat', 'demo-muhasebe']),
  makeId: () => `t${++n}`,
  ...overrides,
});

describe('generatePlan', () => {
  it('schedules a read + unit test for every pending unit before the exam', () => {
    const result = generatePlan(base());
    const reads = result.tasks.filter((t) => t.type === 'read');
    const tests = result.tasks.filter((t) => t.type === 'unitTest');
    expect(reads).toHaveLength(12);
    expect(tests).toHaveLength(12);
    expect(result.tasks.every((t) => t.date >= today && t.date < base().examDate)).toBe(true);
    expect(result.overloaded).toBe(false);
  });

  it('keeps the last two days for mock exams when there is time', () => {
    const result = generatePlan(base());
    expect(result.reviewDays).toBe(2);
    const lastDay = addDays(today, 13);
    const last = result.tasks.filter((t) => t.date === lastDay);
    expect(last.some((t) => t.type === 'mockExam')).toBe(true);
    expect(last.some((t) => t.type === 'read')).toBe(false);
  });

  it('interleaves courses so consecutive units alternate subjects', () => {
    const reads = generatePlan(base()).tasks.filter((t) => t.type === 'read');
    expect(reads[0].courseId).not.toBe(reads[1].courseId);
  });

  it('skips completed units', () => {
    const courses = buildDemoCourses();
    const done = new Set(courses[0].units.map((u) => u.id));
    const reads = generatePlan(base({ completedUnitIds: done })).tasks.filter((t) => t.type === 'read');
    expect(reads).toHaveLength(8);
    expect(reads.some((t) => t.courseId === courses[0].id)).toBe(false);
  });

  it('respects the daily budget when units fit', () => {
    const result = generatePlan(base({ dailyMinutes: 90 }));
    const perDay = new Map<string, number>();
    for (const t of result.tasks) perDay.set(t.date, (perDay.get(t.date) ?? 0) + t.minutes);
    expect(Math.max(...perDay.values())).toBeLessThanOrEqual(90);
  });

  it('flags overload when the units cannot fit', () => {
    const result = generatePlan(base({ examDate: addDays(today, 3), dailyMinutes: 30 }));
    expect(result.overloaded).toBe(true);
    expect(result.tasks.filter((t) => t.type === 'read')).toHaveLength(12);
  });

  it('rejects an exam date that is today or past, and an empty course list', () => {
    expect(() => generatePlan(base({ examDate: today }))).toThrow(PlanError);
    expect(() => generatePlan(base({ courses: [] }))).toThrow(PlanError);
  });

  it('only adds card reviews for courses that have cards', () => {
    const result = generatePlan(base({ coursesWithCards: new Set(['demo-tbt']) }));
    const cardTasks = result.tasks.filter((t) => t.type === 'flashcards');
    expect(cardTasks.length).toBeGreaterThan(0);
    expect(cardTasks.every((t) => t.courseId === 'demo-tbt')).toBe(true);
  });
});
