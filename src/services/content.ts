import { useQuery } from '@tanstack/react-query';

import { DEMO_QUESTIONS } from '@/data/demo/questions';
import type { Question } from '@/types/models';

export interface QuestionFilter {
  courseId?: string | null;
  unitId?: string | null;
}

/**
 * Question bank access. Today it reads the bundled demo bank; the async signature is the seam for
 * a Supabase `questions` table later, so screens already handle loading and error states.
 */
export async function fetchQuestions({ courseId, unitId }: QuestionFilter): Promise<Question[]> {
  return DEMO_QUESTIONS.filter((q) => (!courseId || q.courseId === courseId) && (!unitId || q.unitId === unitId));
}

export function useQuestions(filter: QuestionFilter) {
  return useQuery({
    queryKey: ['questions', filter.courseId ?? null, filter.unitId ?? null],
    queryFn: () => fetchQuestions(filter),
    staleTime: Infinity,
  });
}

/** Synchronous count, for badges and buttons. */
export function questionCount({ courseId, unitId }: QuestionFilter): number {
  return DEMO_QUESTIONS.filter((q) => (!courseId || q.courseId === courseId) && (!unitId || q.unitId === unitId)).length;
}
