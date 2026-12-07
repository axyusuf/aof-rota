import type { Flashcard, LeitnerBox, ReviewRating } from '@/types/models';

/** Days until the next review once a card reaches each box. Box 1 is due immediately. */
export const BOX_INTERVAL_DAYS: Record<LeitnerBox, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

export function isDue(card: Flashcard, now: Date = new Date()): boolean {
  return new Date(card.nextReviewAt).getTime() <= now.getTime();
}

/**
 * Schedules the next review for a flashcard. Supports both legacy boolean (`knew`)
 * and 4-level ratings (`again` / `hard` / `good` / `easy`).
 */
export function reviewCard(
  card: Flashcard,
  outcome: boolean | ReviewRating,
  now: Date = new Date(),
): Flashcard {
  const rating: ReviewRating = typeof outcome === 'boolean' ? (outcome ? 'good' : 'again') : outcome;
  let box: LeitnerBox;
  let intervalDays: number;
  if (rating === 'again') {
    box = 1;
    intervalDays = 0;
  } else if (rating === 'hard') {
    box = Math.max(1, card.box) as LeitnerBox;
    intervalDays = 1;
  } else if (rating === 'easy') {
    box = Math.min(5, card.box + 2) as LeitnerBox;
    intervalDays = BOX_INTERVAL_DAYS[box];
  } else {
    box = Math.min(5, card.box + 1) as LeitnerBox;
    intervalDays = BOX_INTERVAL_DAYS[box];
  }
  const next = new Date(now.getTime() + intervalDays * 86_400_000);
  return {
    ...card,
    box,
    nextReviewAt: next.toISOString(),
    lastReviewedAt: now.toISOString(),
    reviewCount: card.reviewCount + 1,
  };
}

/** Box 4-5 counts as learned. */
export function isMastered(card: Flashcard): boolean {
  return card.box >= 4;
}

export function boxDistribution(cards: Flashcard[]): Record<LeitnerBox, number> {
  const out: Record<LeitnerBox, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const c of cards) out[c.box] += 1;
  return out;
}
