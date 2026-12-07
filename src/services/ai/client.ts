import { z } from 'zod';

import { getAccessToken } from '@/services/supabase/auth';
import { isSupabaseConfigured, supabaseFunctionsUrl } from '@/services/supabase/client';

import type { TutorRequestContext } from './types';

/** Real AI is on whenever Supabase is configured, unless EXPO_PUBLIC_AI_MODE=mock forces the demo tutor. */
export const isRealAiEnabled = isSupabaseConfigured && process.env.EXPO_PUBLIC_AI_MODE !== 'mock';

export type AiErrorCode = 'offline' | 'daily_limit' | 'not_configured' | 'unavailable';

export class AiError extends Error {
  constructor(public readonly code: AiErrorCode) {
    super(code);
  }
}

export const questionSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  unitId: z.string(),
  question: z.string().min(1),
  options: z.array(z.string()).length(5),
  correctAnswer: z.number().int().min(0).max(4),
  explanation: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  isDemo: z.boolean(),
  isAi: z.boolean().optional(),
});

export const chatReplySchema = z.object({ markdown: z.string(), quiz: z.array(questionSchema).optional() });
export const unitReplySchema = z.object({ summary: z.string().min(1), keyPoints: z.array(z.string()) });
export const questionsReplySchema = z.object({ questions: z.array(questionSchema).min(1) });
export const cardsReplySchema = z.object({ cards: z.array(z.object({ front: z.string(), back: z.string() })).min(1) });

/**
 * One call to the `ai-tutor` Edge Function. The model key never leaves the server; the app only
 * sends the anonymous session token.
 */
export async function callAi<T>(
  action: 'chat' | 'unit' | 'questions' | 'cards',
  payload: { context: TutorRequestContext } & Record<string, unknown>,
  schema: z.ZodType<T>,
  timeoutMs = 60_000,
): Promise<T> {
  if (!isRealAiEnabled) throw new AiError('not_configured');
  const token = await getAccessToken();
  if (!token) throw new AiError('offline');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${supabaseFunctionsUrl}/ai-tutor`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
      },
      body: JSON.stringify({ action, ...payload }),
      signal: controller.signal,
    });
    if (res.status === 429) throw new AiError('daily_limit');
    if (res.status === 503) throw new AiError('not_configured');
    if (!res.ok) throw new AiError('unavailable');
    return schema.parse(await res.json());
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Error && (e.name === 'AbortError' || /network/i.test(e.message))) throw new AiError('offline');
    throw new AiError('unavailable');
  } finally {
    clearTimeout(timer);
  }
}
