import { useMemo } from 'react';

import { diffDays, toDateKey } from '@/lib/date';
import { isDue } from '@/lib/leitner';
import { activeDays, minutesOn } from '@/lib/stats';
import { computeStreak } from '@/lib/streak';
import { useAppStore } from '@/store';
import type { Course, StudyTask } from '@/types/models';

export function useToday() {
  return toDateKey();
}

export function useNextExam() {
  const profile = useAppStore((s) => s.profile);
  const today = useToday();
  if (!profile?.examDate) return null;
  return { label: profile.examLabel || 'Sınav', date: profile.examDate, daysLeft: diffDays(today, profile.examDate) };
}

export function useTodayProgress() {
  const sessions = useAppStore((s) => s.sessions);
  const tasks = useAppStore((s) => s.tasks);
  const goal = useAppStore((s) => s.profile?.dailyGoalMinutes ?? 60);
  const today = useToday();
  return useMemo(() => {
    const todayTasks = tasks.filter((t) => t.date === today);
    return {
      minutes: minutesOn(sessions, today),
      goal,
      todayTasks,
      tasksDone: todayTasks.filter((t) => t.done).length,
      streak: computeStreak(activeDays(sessions, tasks), today),
    };
  }, [sessions, tasks, goal, today]);
}

export function useCourse(courseId: string | undefined): Course | undefined {
  return useAppStore((s) => s.courses.find((c) => c.id === courseId));
}

export function useDueCards(courseId?: string | null) {
  const cards = useAppStore((s) => s.flashcards);
  return useMemo(() => {
    const now = new Date();
    return cards.filter((c) => (!courseId || c.courseId === courseId) && isDue(c, now));
  }, [cards, courseId]);
}

/** Stops for the route line: every unit of the given courses in order, first open unit is "current". */
export function useRouteStops(courseIds?: string[]) {
  const courses = useAppStore((s) => s.courses);
  const completed = useAppStore((s) => s.completedUnits);
  return useMemo(() => {
    const pool = courseIds?.length ? courses.filter((c) => courseIds.includes(c.id)) : courses;
    const units = pool.flatMap((c) => [...c.units].sort((a, b) => a.order - b.order));
    const currentIdx = units.findIndex((u) => !completed[u.id]);
    const stops = units.map((u, i) => (completed[u.id] ? ('done' as const) : i === currentIdx ? ('current' as const) : ('todo' as const)));
    return { stops, done: stops.filter((s) => s === 'done').length, total: units.length };
  }, [courses, completed, courseIds]);
}

export function taskHref(task: StudyTask): string {
  switch (task.type) {
    case 'read':
      return `/course/${task.courseId}/unit/${task.unitId}`;
    case 'unitTest':
      return `/exam/setup?courseId=${task.courseId}&unitId=${task.unitId}`;
    case 'flashcards':
      return `/flashcards/review?courseId=${task.courseId}`;
    default:
      return `/exam/setup?courseId=${task.courseId}`;
  }
}
