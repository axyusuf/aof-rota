import type { Flashcard, LeitnerBox } from '@/types/models';

/** Days until the next review once a card reaches each box. Box 1 is due immediately. */
export const BOX_INTERVAL_DAYS: Record<LeitnerBox, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

export function isDue(card: Flashcard, now: Date = new Date()): boolean {
  return new Date(card.nextReviewAt).getTime() <= now.getTime();
}

/**
 * "Bildim" moves the card one box up (max 5) and schedules it later;
 * "Tekrar et" sends it back to box 1, due again right away.
 */
export function reviewCard(card: Flashcard, knew: boolean, now: Date = new Date()): Flashcard {
  const box = (knew ? Math.min(5, card.box + 1) : 1) as LeitnerBox;
  const next = new Date(now.getTime() + BOX_INTERVAL_DAYS[box] * 86_400_000);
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
