import { DEMO_QUESTIONS } from '@/data/demo/questions';
import { addDays, diffDays, formatClock, formatDateInput, parseDateInput } from '@/lib/date';
import { computeAofNet, defaultTimeLimitSec, scoreExam, shuffle } from '@/lib/examScoring';
import { boxDistribution, isDue, isMastered, reviewCard } from '@/lib/leitner';
import { activeDays, activityHeatmap, courseProgress, examTotals, minutesByDay, recentAverage } from '@/lib/stats';
import { computeStreak } from '@/lib/streak';
import { buildDemoCourses } from '@/data/demo/courses';
import type { ExamAttempt, Flashcard, StudySession } from '@/types/models';

describe('date helpers', () => {
  it('adds and diffs calendar days across month boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(diffDays('2026-12-06', '2027-01-05')).toBe(30);
  });
  it('parses Turkish and ISO date input, rejecting impossible dates', () => {
    expect(parseDateInput('15.01.2027')).toBe('2027-01-15');
    expect(parseDateInput('5/1/2027')).toBe('2027-01-05');
    expect(parseDateInput('2027-01-15')).toBe('2027-01-15');
    expect(parseDateInput('31.02.2027')).toBeNull();
    expect(parseDateInput('yarın')).toBeNull();
    expect(formatDateInput('2027-01-15')).toBe('15.01.2027');
  });
  it('formats an exam clock', () => {
    expect(formatClock(75)).toBe('01:15');
    expect(formatClock(3725)).toBe('1:02:05');
    expect(formatClock(-4)).toBe('00:00');
  });
});

describe('exam scoring', () => {
  const qs = DEMO_QUESTIONS.slice(0, 4);
  it('counts correct, wrong and empty answers', () => {
    const answers = [qs[0].correctAnswer, (qs[1].correctAnswer + 1) % 5, null, qs[3].correctAnswer];
    expect(scoreExam(qs, answers)).toEqual({ correct: 2, wrong: 1, empty: 1, scorePct: 50 });
  });
  it('gives 1.5 minutes per question rounded up', () => {
    expect(defaultTimeLimitSec(10)).toBe(15 * 60);
    expect(defaultTimeLimitSec(5)).toBe(8 * 60);
  });
  it('shuffles without losing items', () => {
    expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });
  it('applies AÖF 4-wrong-1-right net penalty and clamps at zero', () => {
    expect(computeAofNet(6, 4, 10, true)).toEqual({ netScore: 5, netPct: 50 });
    expect(computeAofNet(1, 8, 10, true)).toEqual({ netScore: 0, netPct: 0 });
    expect(computeAofNet(6, 4, 10, false)).toEqual({ netScore: 6, netPct: 60 });
  });
});

describe('demo question bank', () => {
  it('has 60 well-formed demo questions with varied answer positions', () => {
    expect(DEMO_QUESTIONS).toHaveLength(60);
    for (const q of DEMO_QUESTIONS) {
      expect(q.isDemo).toBe(true);
      expect(q.options).toHaveLength(5);
      expect(new Set(q.options).size).toBe(5);
      expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswer).toBeLessThan(5);
    }
    const positions = new Set(DEMO_QUESTIONS.map((q) => q.correctAnswer));
    expect(positions.size).toBe(5);
    expect(new Set(DEMO_QUESTIONS.map((q) => q.id)).size).toBe(60);
  });
});

const card = (box: Flashcard['box'], next = '2026-12-06T10:00:00.000Z'): Flashcard => ({
  id: 'c',
  courseId: 'x',
  unitId: null,
  front: 'f',
  back: 'b',
  box,
  nextReviewAt: next,
  lastReviewedAt: null,
  reviewCount: 0,
  isDemo: false,
  createdAt: next,
});

describe('leitner', () => {
  const now = new Date('2026-12-06T12:00:00.000Z');
  it('moves a known card up one box and schedules it later', () => {
    const next = reviewCard(card(2), true, now);
    expect(next.box).toBe(3);
    expect(next.nextReviewAt).toBe('2026-12-09T12:00:00.000Z');
    expect(isDue(next, now)).toBe(false);
  });
  it('sends a missed card back to box 1, due immediately', () => {
    const next = reviewCard(card(4), false, now);
    expect(next.box).toBe(1);
    expect(isDue(next, now)).toBe(true);
  });
  it('caps at box 5 and counts boxes 4-5 as mastered', () => {
    expect(reviewCard(card(5), true, now).box).toBe(5);
    expect(isMastered(card(4))).toBe(true);
    expect(isMastered(card(3))).toBe(false);
    expect(boxDistribution([card(1), card(1), card(5)])).toEqual({ 1: 2, 2: 0, 3: 0, 4: 0, 5: 1 });
  });
  it('supports 4-level ratings (again, hard, good, easy)', () => {
    expect(reviewCard(card(2), 'easy', now).box).toBe(4);
    expect(reviewCard(card(3), 'hard', now).box).toBe(3);
    expect(reviewCard(card(4), 'again', now).box).toBe(1);
  });
});

describe('streak', () => {
  it('counts consecutive days ending today', () => {
    expect(computeStreak(['2026-12-04', '2026-12-05', '2026-12-06'], '2026-12-06')).toEqual({ current: 3, best: 3, activeToday: true });
  });
  it('keeps yesterday’s streak alive until today ends', () => {
    expect(computeStreak(['2026-12-04', '2026-12-05'], '2026-12-06').current).toBe(2);
  });
  it('resets after a missed day but remembers the best run', () => {
    const s = computeStreak(['2026-11-01', '2026-11-02', '2026-11-03', '2026-12-05'], '2026-12-07');
    expect(s.current).toBe(0);
    expect(s.best).toBe(3);
  });
});

describe('stats', () => {
  const session = (date: string, minutes: number): StudySession => ({
    id: date + minutes,
    date,
    minutes,
    source: 'task',
    courseId: null,
    taskId: null,
    at: `${date}T10:00:00.000Z`,
  });
  it('builds a 7-day minutes series ending today', () => {
    const week = minutesByDay([session('2026-12-06', 20), session('2026-12-06', 10), session('2026-12-01', 5), session('2026-11-20', 99)], '2026-12-06');
    expect(week).toHaveLength(7);
    expect(week[0]).toEqual({ date: '2026-11-30', minutes: 0 });
    expect(week[1]).toEqual({ date: '2026-12-01', minutes: 5 });
    expect(week[6]).toEqual({ date: '2026-12-06', minutes: 30 });
  });
  it('derives active days from sessions and finished tasks', () => {
    const days = activeDays([session('2026-12-05', 10)], [
      { id: 't', planId: 'p', date: '2026-12-06', type: 'read', courseId: 'c', unitId: null, minutes: 25, done: true, doneAt: '2026-12-06T09:00:00.000Z' },
    ]);
    expect([...days].sort()).toEqual(['2026-12-05', '2026-12-06']);
  });
  it('computes course progress and exam totals', () => {
    const course = buildDemoCourses()[0];
    expect(courseProgress(course, { [course.units[0].id]: 'x' })).toBe(25);
    const attempt = (scorePct: number, correct: number, finishedAt: string) =>
      ({ questions: DEMO_QUESTIONS.slice(0, 10), correct, scorePct, finishedAt }) as unknown as ExamAttempt;
    const attempts = [attempt(60, 6, '2026-12-01'), attempt(80, 8, '2026-12-03'), attempt(100, 10, '2026-12-05'), attempt(20, 2, '2026-11-01')];
    expect(examTotals(attempts)).toEqual({ attempts: 4, questions: 40, correct: 26, accuracy: 65 });
    expect(recentAverage(attempts)).toBe(80);
    expect(recentAverage([])).toBeNull();
  });
  it('builds an activity heatmap with 0-4 intensity levels', () => {
    const cells = activityHeatmap([session('2026-12-06', 65), session('2026-12-05', 20)], [], '2026-12-06', 7);
    expect(cells).toHaveLength(7);
    expect(cells[5].level).toBe(2);
    expect(cells[6].level).toBe(4);
  });
});
