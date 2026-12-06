import { z } from 'zod';

import type { TutorReply, TutorRequest } from './types';

const questionSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  unitId: z.string(),
  question: z.string(),
  options: z.array(z.string()).min(2),
  correctAnswer: z.number().int().min(0),
  explanation: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  isDemo: z.boolean(),
});

const replySchema = z.object({
  markdown: z.string(),
  quiz: z.array(questionSchema).optional(),
});

/**
 * Talks to the `ai-tutor` Supabase Edge Function. The model provider key lives only in that
 * function's secrets; the app sends the signed-in user's JWT.
 */
export class EdgeAiProvider {
  constructor(
    private readonly functionsUrl: string,
    private readonly publishableKey: string,
    private readonly timeoutMs = 45_000,
  ) {}

  async send(request: TutorRequest, accessToken: string): Promise<TutorReply> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(`${this.functionsUrl}/ai-tutor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          apikey: this.publishableKey,
        },
        body: JSON.stringify({ ...request, messages: request.messages.slice(-12) }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`ai-tutor ${res.status}`);
      const parsed = replySchema.parse(await res.json());
      return { ...parsed, isMock: false };
    } finally {
      clearTimeout(timer);
    }
  }
}
