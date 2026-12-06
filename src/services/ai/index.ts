import { getApp } from '@/store';
import { getAccessToken } from '@/services/supabase/auth';
import { isSupabaseConfigured, supabaseFunctionsUrl } from '@/services/supabase/client';

import { EdgeAiProvider } from './edgeProvider';
import { MockAiProvider } from './mockProvider';
import type { AiProvider } from './types';

export type { AiProvider, TutorReply, TutorRequest } from './types';

const mock = new MockAiProvider(() => {
  const s = getApp();
  return { courses: s.courses, completedUnits: s.completedUnits, profile: s.profile };
});

/**
 * `EXPO_PUBLIC_AI_MODE=edge` plus Supabase settings -> real model through the `ai-tutor` Edge
 * Function for signed-in users (signed-out users keep the on-device demo tutor).
 * Anything else -> on-device demo tutor.
 */
function createProvider(): AiProvider {
  if (process.env.EXPO_PUBLIC_AI_MODE !== 'edge' || !isSupabaseConfigured) return mock;
  const edge = new EdgeAiProvider(supabaseFunctionsUrl, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '');
  return {
    kind: 'edge',
    async send(request) {
      const token = await getAccessToken();
      return token ? edge.send(request, token) : mock.send(request);
    },
  };
}

export const aiProvider: AiProvider = createProvider();
