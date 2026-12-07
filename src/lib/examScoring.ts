import type { Question } from '@/types/models';

export interface ExamScore {
  correct: number;
  wrong: number;
  empty: number;
  /** 0-100, rounded. Empty answers count as not correct. */
  scorePct: number;
}

export function scoreExam(questions: Question[], answers: (number | null)[]): ExamScore {
  let correct = 0;
  let wrong = 0;
  let empty = 0;
  questions.forEach((q, i) => {
    const a = answers[i];
    if (a === null || a === undefined) empty += 1;
    else if (a === q.correctAnswer) correct += 1;
    else wrong += 1;
  });
  const scorePct = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  return { correct, wrong, empty, scorePct };
}

export interface AofNetScore {
  netScore: number;
  netPct: number;
}

/**
 * Anadolu AÖF scoring: 4 wrong answers deduct 1 correct answer when `applyPenalty` is true.
 * Clamped at 0 so negative nets never produce negative percentages.
 */
export function computeAofNet(
  correct: number,
  wrong: number,
  total: number,
  applyPenalty = true,
): AofNetScore {
  const rawNet = applyPenalty ? correct - wrong / 4 : correct;
  const netScore = Math.max(0, Math.round(rawNet * 100) / 100);
  const netPct = total ? Math.round((netScore / total) * 100) : 0;
  return { netScore, netPct };
}

/** Default time budget: 1.5 minutes per question, rounded up to whole minutes. */
export function defaultTimeLimitSec(questionCount: number): number {
  return Math.ceil(questionCount * 1.5) * 60;
}

/** Fisher-Yates on a copy; `random` is injectable for tests. */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
