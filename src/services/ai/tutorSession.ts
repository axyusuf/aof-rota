import { uid } from '@/lib/id';
import { getApp, useAppStore } from '@/store';

import { aiProvider } from './index';

/**
 * Sends a question to the tutor. Lives outside React so any screen can start a question
 * (e.g. "AI ile açıkla" on exam results) and the chat screen only renders store state.
 * `retry` re-sends the last failed question without adding it to the chat twice.
 */
export async function askTutor(text: string, { retry = false }: { retry?: boolean } = {}): Promise<void> {
  const content = text.trim();
  const state = getApp();
  if (!content || state.tutorPending) return;

  if (!retry) {
    state.addChatMessage({ id: uid('m_'), role: 'user', content, createdAt: new Date().toISOString() });
  }
  useAppStore.setState({ tutorPending: true, tutorFailedText: null });

  const { chat, courses, tutorContext } = getApp();
  const course = courses.find((c) => c.id === tutorContext.courseId) ?? null;
  const unit = course?.units.find((u) => u.id === tutorContext.unitId) ?? null;

  try {
    const reply = await aiProvider.send({
      messages: chat.slice(-12).map((m) => ({ role: m.role, content: m.content })),
      context: {
        course: course ? { id: course.id, name: course.name, code: course.code } : null,
        unit: unit ? { id: unit.id, title: unit.title, summary: unit.summary, keyPoints: unit.keyPoints } : null,
      },
    });
    getApp().addChatMessage({
      id: uid('m_'),
      role: 'assistant',
      content: reply.markdown,
      quiz: reply.quiz,
      actions: reply.actions,
      isMock: reply.isMock,
      createdAt: new Date().toISOString(),
    });
  } catch {
    useAppStore.setState({ tutorFailedText: content });
  } finally {
    useAppStore.setState({ tutorPending: false });
  }
}
