import { callAi, chatReplySchema } from './client';
import type { AiProvider, TutorReply, TutorRequest } from './types';

/** Chat through the `ai-tutor` Edge Function (model key stays in Supabase secrets). */
export class EdgeAiProvider implements AiProvider {
  readonly kind = 'edge' as const;

  async send(request: TutorRequest): Promise<TutorReply> {
    const reply = await callAi(
      'chat',
      { context: request.context, messages: request.messages.slice(-12) },
      chatReplySchema,
    );
    return { ...reply, isMock: false };
  }
}
