import { buildDemoCourses } from '@/data/demo/courses';
import { DEMO_QUESTIONS } from '@/data/demo/questions';
import { addDays, toDateKey } from '@/lib/date';
import { detectIntent, parseWrongAnswerPrompt, requestedQuestionCount } from '@/services/ai/intent';
import { MockAiProvider, type TutorKnowledge } from '@/services/ai/mockProvider';
import type { TutorRequest } from '@/services/ai/types';
import { tr } from '@/i18n/tr';

const courses = buildDemoCourses();
const knowledge: TutorKnowledge = {
  courses,
  completedUnits: {},
  profile: { name: 'Ada', program: '', examLabel: 'Ara sınav', examDate: addDays(toDateKey(), 20), dailyGoalMinutes: 60, createdAt: '' },
};
const tutor = new MockAiProvider(() => knowledge, 0);
const ask = (text: string, courseIdx: number | null = null, unitIdx: number | null = null): TutorRequest => {
  const c = courseIdx === null ? null : courses[courseIdx];
  const u = c && unitIdx !== null ? c.units[unitIdx] : null;
  return {
    messages: [{ role: 'user', content: text }],
    context: {
      course: c ? { id: c.id, name: c.name, code: c.code } : null,
      unit: u ? { id: u.id, title: u.title, summary: u.summary, keyPoints: u.keyPoints } : null,
    },
  };
};

describe('intent detection', () => {
  it('maps the four quick suggestions to their intents', () => {
    expect(detectIntent(tr.tutor.suggestions.explain)).toBe('explain');
    expect(detectIntent(tr.tutor.suggestions.quiz)).toBe('quiz');
    expect(detectIntent(tr.tutor.suggestions.summary)).toBe('summary');
    expect(detectIntent(tr.tutor.suggestions.plan)).toBe('plan');
    expect(detectIntent(tr.tutor.suggestions.example)).toBe('example');
  });
  it('recognises the wrong-answer prompt and its fields', () => {
    const prompt = tr.tutor.explainWrongPrompt
      .replace('{{question}}', 'Q?')
      .replace('{{mine}}', 'A')
      .replace('{{correct}}', 'B');
    expect(detectIntent(prompt)).toBe('wrongAnswer');
    expect(parseWrongAnswerPrompt(prompt)).toEqual({ question: 'Q?', mine: 'A', correct: 'B' });
  });
  it('reads a requested question count', () => {
    expect(requestedQuestionCount('Bana 5 soru hazırla')).toBe(5);
    expect(requestedQuestionCount('test yap')).toBe(10);
    expect(requestedQuestionCount('99 soru')).toBe(20);
  });
});

describe('MockAiProvider', () => {
  it('flags every reply as mock', async () => {
    const reply = await tutor.send(ask('merhaba', 0, 0));
    expect(reply.isMock).toBe(true);
  });

  it('explains the selected unit from its own content', () => {
    const reply = tutor.answer(ask(tr.tutor.suggestions.explain, 1, 1));
    expect(reply.markdown).toContain(courses[1].units[1].title);
    expect(reply.markdown).toContain(courses[1].units[1].keyPoints[0]);
  });

  it('builds a quiz from the unit bank, capped by what exists', () => {
    const reply = tutor.answer(ask(tr.tutor.suggestions.quiz, 0, 2));
    expect(reply.quiz).toHaveLength(5);
    expect(reply.quiz?.every((q) => q.unitId === courses[0].units[2].id)).toBe(true);
  });

  it('builds a 10-question quiz for a whole course', () => {
    const reply = tutor.answer(ask(tr.tutor.suggestions.quiz, 2));
    expect(reply.quiz).toHaveLength(10);
    expect(reply.quiz?.every((q) => q.courseId === courses[2].id)).toBe(true);
  });

  it('finds the topic from the question text when nothing is selected', () => {
    const reply = tutor.answer(ask('Fırsat maliyeti nedir, basitçe anlatır mısın?'));
    expect(reply.markdown).toContain('Temel Kavramlar ve Kıtlık');
  });

  it('asks for a topic when it cannot tell what to summarise', () => {
    const reply = tutor.answer(ask(tr.tutor.suggestions.summary));
    expect(reply.markdown).toContain('Hangi konu?');
  });

  it('writes a plan with the days left and links to plan setup', () => {
    const reply = tutor.answer(ask(tr.tutor.suggestions.plan));
    expect(reply.markdown).toContain('20 gün');
    expect(reply.actions?.[0].href).toBe('/plan/setup');
  });

  it('explains a wrong answer using the question bank', () => {
    const q = DEMO_QUESTIONS[0];
    const prompt = tr.tutor.explainWrongPrompt
      .replace('{{question}}', q.question)
      .replace('{{mine}}', q.options[(q.correctAnswer + 1) % 5])
      .replace('{{correct}}', q.options[q.correctAnswer]);
    const reply = tutor.answer(ask(prompt));
    expect(reply.markdown).toContain(q.explanation);
  });
});
