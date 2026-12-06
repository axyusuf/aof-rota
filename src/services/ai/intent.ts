import type { TutorIntent } from './types';

const lower = (s: string) => s.toLocaleLowerCase('tr-TR');

/** Keyword intent detection for the on-device demo tutor (Turkish). Order matters. */
export function detectIntent(message: string): TutorIntent {
  const m = lower(message);
  if (/yanlış (yaptım|cevap)|neden yanlış|yanlışım|doğru cevap:/.test(m)) return 'wrongAnswer';
  if (/plan|program|takvim|nasıl çalış/.test(m)) return 'plan';
  if (/\bsoru|\btest|quiz|deneme/.test(m)) return 'quiz';
  if (/özet/.test(m)) return 'summary';
  if (/örnek/.test(m)) return 'example';
  if (/anlat|açıkla|nedir|ne demek|basit|nasıl/.test(m)) return 'explain';
  return 'general';
}

/** "Bana 5 soru hazırla" -> 5. Defaults to 10, capped to 1..20. */
export function requestedQuestionCount(message: string, fallback = 10): number {
  const match = /(\d{1,2})\s*(soru|tane)/.exec(lower(message));
  const n = match ? Number(match[1]) : fallback;
  return Math.max(1, Math.min(20, n));
}

/** Finds the words of `message` that also appear in `text` (4+ letters), for topic matching. */
export function overlapScore(message: string, text: string): number {
  const words = new Set(lower(message).split(/[^a-zçğıöşü0-9]+/).filter((w) => w.length >= 4));
  if (!words.size) return 0;
  const hay = lower(text);
  let score = 0;
  for (const w of words) if (hay.includes(w.slice(0, Math.max(4, w.length - 2)))) score += 1;
  return score;
}

/** Pulls the fields out of the prompt built by `tutor.explainWrongPrompt`. */
export function parseWrongAnswerPrompt(message: string): { question: string; mine: string; correct: string } | null {
  const q = /Soru:\s*(.+)/.exec(message);
  const mine = /Benim cevabım:\s*(.+)/.exec(message);
  const correct = /Doğru cevap:\s*(.+)/.exec(message);
  if (!q || !correct) return null;
  return { question: q[1].trim(), mine: mine?.[1].trim() ?? '', correct: correct[1].trim() };
}
