jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import { DEMO_QUESTIONS } from '@/data/demo/questions';
import { useAppStore } from '@/store';

const reset = () => useAppStore.getState().resetAll();

describe('onboarding without personal data', () => {
  beforeEach(reset);

  it('creates a profile with study defaults only and adds just the picked courses', () => {
    useAppStore.getState().completeOnboarding(['demo-iktisat']);
    const s = useAppStore.getState();
    expect(Object.keys(s.profile ?? {}).sort()).toEqual([
      'createdAt',
      'dailyGoalMinutes',
      'dailyQuestionGoal',
      'examDate',
      'examLabel',
      'useNetScoring',
    ]);
    expect(s.profile).toMatchObject({
      examDate: null,
      examLabel: '',
      dailyGoalMinutes: 60,
      dailyQuestionGoal: 20,
      useNetScoring: true,
    });
    expect(s.courses.map((c) => c.id)).toEqual(['demo-iktisat']);
    expect(s.flashcards.length).toBeGreaterThan(0);
    expect(s.flashcards.every((f) => f.courseId === 'demo-iktisat')).toBe(true);
    expect(s.materials.every((m) => m.courseId === 'demo-iktisat')).toBe(true);
  });

  it('lets the student skip course selection', () => {
    useAppStore.getState().completeOnboarding([]);
    const s = useAppStore.getState();
    expect(s.profile).not.toBeNull();
    expect(s.courses).toHaveLength(0);
  });

  it('adds catalog courses later without duplicating existing ones', () => {
    useAppStore.getState().completeOnboarding(['demo-iktisat']);
    const cardsBefore = useAppStore.getState().flashcards.length;
    useAppStore.getState().addCatalogCourses(['demo-iktisat', 'demo-tbt']);
    const s = useAppStore.getState();
    expect(s.courses.map((c) => c.id)).toEqual(['demo-iktisat', 'demo-tbt']);
    expect(new Set(s.flashcards.map((f) => f.id)).size).toBe(s.flashcards.length);
    expect(s.flashcards.length).toBeGreaterThan(cardsBefore);
  });

  it('drops the name and program stored by version 1', () => {
    const migrate = useAppStore.persist.getOptions().migrate!;
    const migrated = migrate(
      { profile: { name: 'Ada', program: 'İşletme', examLabel: 'Final', examDate: null, dailyGoalMinutes: 45, createdAt: 'x' } },
      1,
    ) as { profile: Record<string, unknown> };
    expect(migrated.profile).toEqual({
      examLabel: 'Final',
      examDate: null,
      dailyGoalMinutes: 45,
      dailyQuestionGoal: 20,
      useNetScoring: true,
      createdAt: 'x',
    });
  });

  it('tracks wrong and saved questions and resolves mistakes when answered right', () => {
    const qs = DEMO_QUESTIONS.slice(0, 2);
    useAppStore.getState().completeOnboarding(['demo-iktisat']);
    useAppStore.getState().startExam({
      title: 'Test',
      mode: 'course',
      courseId: 'demo-iktisat',
      unitId: null,
      questions: qs,
      timeLimitSec: 300,
    });
    useAppStore.getState().answerQuestion(0, (qs[0].correctAnswer + 1) % 5);
    useAppStore.getState().answerQuestion(1, qs[1].correctAnswer);
    const attemptId = useAppStore.getState().finishExam(false);
    expect(attemptId).toBeTruthy();
    expect(Object.keys(useAppStore.getState().wrongQuestions)).toEqual([qs[0].id]);

    useAppStore.getState().toggleSavedQuestion(qs[1]);
    expect(useAppStore.getState().savedQuestions[qs[1].id]).toBeDefined();

    useAppStore.getState().startExam({
      title: 'Mistakes',
      mode: 'mistakes',
      courseId: null,
      unitId: null,
      questions: [qs[0]],
      timeLimitSec: 120,
    });
    useAppStore.getState().answerQuestion(0, qs[0].correctAnswer);
    useAppStore.getState().finishExam(false);
    expect(Object.keys(useAppStore.getState().wrongQuestions)).toEqual([]);
  });
});
