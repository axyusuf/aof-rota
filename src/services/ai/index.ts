import { getApp } from '@/store';

import { isRealAiEnabled } from './client';
import { EdgeAiProvider } from './edgeProvider';
import { MockAiProvider } from './mockProvider';
import type { AiProvider } from './types';

export type { AiProvider, TutorReply, TutorRequest } from './types';

/**
 * Real AI (Supabase `ai-tutor` Edge Function) whenever Supabase is configured; otherwise the
 * on-device demo tutor, which only knows the bundled sample content.
 */
export const aiProvider: AiProvider = isRealAiEnabled
  ? new EdgeAiProvider()
  : new MockAiProvider(() => {
      const s = getApp();
      return { courses: s.courses, completedUnits: s.completedUnits, profile: s.profile };
    });
