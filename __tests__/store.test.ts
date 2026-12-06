jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

import { useAppStore } from '@/store';

const reset = () => useAppStore.getState().resetAll();

describe('onboarding without personal data', () => {
  beforeEach(reset);

  it('creates a profile with study defaults only and adds just the picked courses', () => {
    useAppStore.getState().completeOnboarding(['demo-iktisat']);
    const s = useAppStore.getState();
    expect(Object.keys(s.profile ?? {}).sort()).toEqual(['createdAt', 'dailyGoalMinutes', 'examDate', 'examLabel']);
    expect(s.profile).toMatchObject({ examDate: null, examLabel: '', dailyGoalMinutes: 60 });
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
    expect(migrated.profile).toEqual({ examLabel: 'Final', examDate: null, dailyGoalMinutes: 45, createdAt: 'x' });
  });
});
