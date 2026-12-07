import { useQuery } from '@tanstack/react-query';

import { SAK201U_QUESTIONS } from '@/data/bank/sak201u';
import { getUniversalQuestionsForCourses } from '@/data/bank/universal';
import { DEMO_QUESTIONS } from '@/data/demo/questions';
import { getApp, useAppStore } from '@/store';
import type { ExamScopeFilter, Question, QuestionCategory } from '@/types/models';

export interface QuestionFilter {
  courseId?: string | null;
  unitId?: string | null;
  scope?: ExamScopeFilter;
  category?: QuestionCategory | 'all';
}

export function getQuestionCategory(q: Question): QuestionCategory {
  return q.category ?? (q.difficulty === 'hard' ? 'challenging' : 'past_like');
}

function matchesScope(q: Question, scope: ExamScopeFilter | undefined): boolean {
  if (!scope || scope === 'all') return true;
  const course = getApp().courses.find((c) => c.id === q.courseId);
  const unit = course?.units.find((u) => u.id === q.unitId);
  if (!unit?.scope) return true;
  return unit.scope === scope;
}

function matchesCategory(q: Question, category: QuestionCategory | 'all' | undefined): boolean {
  if (!category || category === 'all') return true;
  return getQuestionCategory(q) === category;
}

function getAllCombinedQuestions(): Question[] {
  const courses = getApp().courses ?? [];
  const aiPool = getApp().aiQuestions ?? [];
  const base = [...SAK201U_QUESTIONS, ...aiPool, ...DEMO_QUESTIONS];
  const universal = getUniversalQuestionsForCourses(courses, base);
  return [...base, ...universal];
}

/**
 * Local-first question bank combining handcrafted curriculum questions (`SAK201U_QUESTIONS`, `DEMO_QUESTIONS`)
 * and deterministic syllabus-aware questions for every course/unit in the user's catalog.
 */
export async function fetchQuestions({ courseId, unitId, scope, category }: QuestionFilter): Promise<Question[]> {
  return getAllCombinedQuestions().filter(
    (q) =>
      (!courseId || q.courseId === courseId) &&
      (!unitId || q.unitId === unitId) &&
      matchesScope(q, scope) &&
      matchesCategory(q, category),
  );
}

export function useQuestions(filter: QuestionFilter) {
  const aiCount = useAppStore((s) => s.aiQuestions.length);
  const coursesCount = useAppStore((s) => s.courses.length);
  return useQuery({
    queryKey: [
      'questions',
      filter.courseId ?? null,
      filter.unitId ?? null,
      filter.scope ?? 'all',
      filter.category ?? 'all',
      aiCount,
      coursesCount,
    ],
    queryFn: () => fetchQuestions(filter),
    staleTime: Infinity,
  });
}

/** Synchronous count, for badges and buttons. */
export function questionCount({ courseId, unitId, scope, category }: QuestionFilter): number {
  return getAllCombinedQuestions().filter(
    (q) =>
      (!courseId || q.courseId === courseId) &&
      (!unitId || q.unitId === unitId) &&
      matchesScope(q, scope) &&
      matchesCategory(q, category),
  ).length;
}
