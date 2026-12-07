import type { AiAction, Question } from '@/types/models';

export interface TutorTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface TutorRequestContext {
  course: { id: string; name: string; code: string; aim?: string } | null;
  unit: { id: string; title: string; summary: string; keyPoints: string[] } | null;
}

export interface TutorRequest {
  messages: TutorTurn[];
  context: TutorRequestContext;
}

export interface TutorReply {
  /** Light Markdown: `## heading`, `**bold**`, `- bullet`, `1. item`, `> tip`. */
  markdown: string;
  quiz?: Question[];
  actions?: AiAction[];
  isMock: boolean;
}

export interface AiProvider {
  readonly kind: 'mock' | 'edge';
  send(request: TutorRequest): Promise<TutorReply>;
}

export type TutorIntent = 'explain' | 'example' | 'summary' | 'quiz' | 'plan' | 'wrongAnswer' | 'general';
