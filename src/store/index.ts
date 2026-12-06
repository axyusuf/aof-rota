import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { buildDemoCourses, buildDemoMaterials } from '@/data/demo/courses';
import { buildDemoFlashcards } from '@/data/demo/flashcards';
import { toDateKey } from '@/lib/date';
import { scoreExam } from '@/lib/examScoring';
import { uid } from '@/lib/id';
import { reviewCard } from '@/lib/leitner';
import { generatePlan } from '@/lib/planGenerator';
import type { CourseAccent } from '@/theme/tokens';
import type {
  ChatMessage,
  Course,
  DateKey,
  ExamAttempt,
  ExamMode,
  ExamSession,
  Flashcard,
  Material,
  MaterialKind,
  Note,
  Profile,
  Question,
  SessionSource,
  StudyPlan,
  StudySession,
  StudyTask,
  TaskType,
  ThemeMode,
  TutorContext,
} from '@/types/models';

export interface AppData {
  profile: Profile | null;
  themeMode: ThemeMode;
  courses: Course[];
  /** unitId -> ISO time the unit was completed. */
  completedUnits: Record<string, string>;
  notes: Note[];
  materials: Material[];
  flashcards: Flashcard[];
  activeExam: ExamSession | null;
  attempts: ExamAttempt[];
  plan: StudyPlan | null;
  tasks: StudyTask[];
  sessions: StudySession[];
  chat: ChatMessage[];
  tutorContext: TutorContext;
}


export interface NewCourseInput {
  name: string;
  code: string;
  accent: CourseAccent;
  unitTitles: string[];
}

export interface StartExamInput {
  title: string;
  mode: ExamMode;
  courseId: string | null;
  unitId: string | null;
  questions: Question[];
  timeLimitSec: number;
}

export interface CreatePlanInput {
  examDate: DateKey;
  courseIds: string[];
  dailyMinutes: number;
  goal: string;
}

interface AppActions {
  hydrated: boolean;
  /** Runtime only (not persisted): an AI reply is on its way / the last question failed. */
  tutorPending: boolean;
  tutorFailedText: string | null;
  /** First launch: the student only picks courses; nothing personal is asked. */
  completeOnboarding: (catalogIds: string[]) => void;
  /** Adds catalog courses (with their demo materials and cards); already-added ones are skipped. */
  addCatalogCourses: (catalogIds: string[]) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  setThemeMode: (mode: ThemeMode) => void;
  resetAll: () => void;

  addCourse: (input: NewCourseInput) => string;
  deleteCourse: (courseId: string) => void;
  setUnitDone: (unitId: string, done: boolean) => void;

  addNote: (input: { courseId: string; unitId: string | null; title: string; body: string }) => void;
  updateNote: (id: string, patch: { title: string; body: string }) => void;
  deleteNote: (id: string) => void;

  addMaterial: (input: { courseId: string; title: string; url: string; kind: MaterialKind }) => void;
  deleteMaterial: (id: string) => void;

  addFlashcard: (input: { courseId: string; unitId: string | null; front: string; back: string }) => void;
  deleteFlashcard: (id: string) => void;
  reviewFlashcard: (id: string, knew: boolean) => void;
  finishFlashcardSession: (input: { courseId: string | null; reviewed: number; seconds: number }) => void;

  startExam: (input: StartExamInput) => void;
  answerQuestion: (index: number, option: number | null) => void;
  goToQuestion: (index: number) => void;
  finishExam: (timedOut: boolean) => string | null;
  discardExam: () => void;

  createPlan: (input: CreatePlanInput) => { overloaded: boolean };
  setTaskDone: (taskId: string, done: boolean) => void;
  deletePlan: () => void;

  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  setTutorContext: (context: TutorContext) => void;
}

export type AppState = AppData & AppActions;

const initialData: AppData = {
  profile: null,
  themeMode: 'dark',
  courses: [],
  completedUnits: {},
  notes: [],
  materials: [],
  flashcards: [],
  activeExam: null,
  attempts: [],
  plan: null,
  tasks: [],
  sessions: [],
  chat: [],
  tutorContext: { courseId: null, unitId: null },
};

const CHAT_LIMIT = 60;

/** Neutral defaults; the student can set an exam date and daily goal later from Profile. */
const DEFAULT_PROFILE: Omit<Profile, 'createdAt'> = {
  examLabel: '',
  examDate: null,
  dailyGoalMinutes: 60,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const logSession = (
        minutes: number,
        source: SessionSource,
        courseId: string | null,
        taskId: string | null = null,
      ): StudySession[] => {
        if (minutes <= 0) return get().sessions;
        const now = new Date();
        return [
          ...get().sessions,
          { id: uid('s_'), date: toDateKey(now), minutes, source, courseId, taskId, at: now.toISOString() },
        ];
      };

      /** Ticks today's first open plan task matching the finished activity. */
      const completeMatchingTask = (match: (t: StudyTask) => boolean): StudyTask[] => {
        const today = toDateKey();
        const tasks = get().tasks;
        const idx = tasks.findIndex((t) => t.date === today && !t.done && match(t));
        if (idx < 0) return tasks;
        const next = tasks.slice();
        next[idx] = { ...next[idx], done: true, doneAt: new Date().toISOString() };
        return next;
      };

      return {
        ...initialData,
        hydrated: false,
        tutorPending: false,
        tutorFailedText: null,

        completeOnboarding: (catalogIds) => {
          set({ profile: { ...DEFAULT_PROFILE, createdAt: new Date().toISOString() } });
          get().addCatalogCourses(catalogIds);
        },
        addCatalogCourses: (catalogIds) => {
          const s = get();
          const have = new Set(s.courses.map((c) => c.id));
          const ids = new Set(catalogIds.filter((id) => !have.has(id)));
          if (!ids.size) return;
          const now = new Date().toISOString();
          set({
            courses: [...s.courses, ...buildDemoCourses().filter((c) => ids.has(c.id))],
            materials: [...s.materials, ...buildDemoMaterials().filter((m) => ids.has(m.courseId))],
            flashcards: [...s.flashcards, ...buildDemoFlashcards(now).filter((f) => ids.has(f.courseId))],
          });
        },
        updateProfile: (patch) => {
          const profile = get().profile;
          if (profile) set({ profile: { ...profile, ...patch } });
        },
        setThemeMode: (themeMode) => set({ themeMode }),
        resetAll: () => set({ ...initialData, themeMode: get().themeMode }),

        addCourse: ({ name, code, accent, unitTitles }) => {
          const id = uid('c_');
          const course: Course = {
            id,
            name: name.trim(),
            code: code.trim().toUpperCase(),
            accent,
            isDemo: false,
            createdAt: new Date().toISOString(),
            units: unitTitles.map((title, i) => ({
              id: `${id}-u${i + 1}`,
              courseId: id,
              order: i + 1,
              title: title.trim(),
              summary: '',
              keyPoints: [],
              isDemo: false,
            })),
          };
          set({ courses: [...get().courses, course] });
          return id;
        },
        deleteCourse: (courseId) => {
          const s = get();
          const course = s.courses.find((c) => c.id === courseId);
          const unitIds = new Set(course?.units.map((u) => u.id));
          const completedUnits = Object.fromEntries(
            Object.entries(s.completedUnits).filter(([unitId]) => !unitIds.has(unitId)),
          );
          const plan = s.plan
            ? { ...s.plan, courseIds: s.plan.courseIds.filter((id) => id !== courseId) }
            : null;
          set({
            courses: s.courses.filter((c) => c.id !== courseId),
            completedUnits,
            notes: s.notes.filter((n) => n.courseId !== courseId),
            materials: s.materials.filter((m) => m.courseId !== courseId),
            flashcards: s.flashcards.filter((f) => f.courseId !== courseId),
            tasks: s.tasks.filter((t) => t.courseId !== courseId),
            plan: plan && plan.courseIds.length ? plan : null,
            tutorContext:
              s.tutorContext.courseId === courseId ? { courseId: null, unitId: null } : s.tutorContext,
          });
        },
        setUnitDone: (unitId, done) => {
          const next = { ...get().completedUnits };
          if (done) next[unitId] = next[unitId] ?? new Date().toISOString();
          else delete next[unitId];
          set({ completedUnits: next });
        },

        addNote: ({ courseId, unitId, title, body }) => {
          const now = new Date().toISOString();
          set({
            notes: [
              { id: uid('n_'), courseId, unitId, title: title.trim(), body: body.trim(), createdAt: now, updatedAt: now },
              ...get().notes,
            ],
          });
        },
        updateNote: (id, { title, body }) =>
          set({
            notes: get().notes.map((n) =>
              n.id === id ? { ...n, title: title.trim(), body: body.trim(), updatedAt: new Date().toISOString() } : n,
            ),
          }),
        deleteNote: (id) => set({ notes: get().notes.filter((n) => n.id !== id) }),

        addMaterial: ({ courseId, title, url, kind }) =>
          set({
            materials: [
              ...get().materials,
              { id: uid('m_'), courseId, title: title.trim(), url: url.trim(), kind, isDemo: false, createdAt: new Date().toISOString() },
            ],
          }),
        deleteMaterial: (id) => set({ materials: get().materials.filter((m) => m.id !== id) }),

        addFlashcard: ({ courseId, unitId, front, back }) => {
          const now = new Date().toISOString();
          set({
            flashcards: [
              {
                id: uid('f_'),
                courseId,
                unitId,
                front: front.trim(),
                back: back.trim(),
                box: 1,
                nextReviewAt: now,
                lastReviewedAt: null,
                reviewCount: 0,
                isDemo: false,
                createdAt: now,
              },
              ...get().flashcards,
            ],
          });
        },
        deleteFlashcard: (id) => set({ flashcards: get().flashcards.filter((f) => f.id !== id) }),
        reviewFlashcard: (id, knew) =>
          set({ flashcards: get().flashcards.map((f) => (f.id === id ? reviewCard(f, knew) : f)) }),
        finishFlashcardSession: ({ courseId, reviewed, seconds }) => {
          if (reviewed <= 0) return;
          const minutes = Math.max(1, Math.round(seconds / 60));
          set({
            sessions: logSession(minutes, 'flashcards', courseId),
            tasks: completeMatchingTask((t) => t.type === 'flashcards' && (!courseId || t.courseId === courseId)),
          });
        },

        startExam: (input) =>
          set({
            activeExam: {
              id: uid('e_'),
              ...input,
              answers: input.questions.map(() => null),
              current: 0,
              startedAt: new Date().toISOString(),
            },
          }),
        answerQuestion: (index, option) => {
          const exam = get().activeExam;
          if (!exam) return;
          const answers = exam.answers.slice();
          answers[index] = option;
          set({ activeExam: { ...exam, answers } });
        },
        goToQuestion: (index) => {
          const exam = get().activeExam;
          if (!exam) return;
          const current = Math.max(0, Math.min(exam.questions.length - 1, index));
          set({ activeExam: { ...exam, current } });
        },
        finishExam: (timedOut) => {
          const exam = get().activeExam;
          if (!exam) return null;
          const finishedAt = new Date();
          const elapsed = Math.round((finishedAt.getTime() - new Date(exam.startedAt).getTime()) / 1000);
          const durationSec = Math.min(elapsed, exam.timeLimitSec);
          const attempt: ExamAttempt = {
            id: exam.id,
            title: exam.title,
            mode: exam.mode,
            courseId: exam.courseId,
            unitId: exam.unitId,
            questions: exam.questions,
            answers: exam.answers,
            ...scoreExam(exam.questions, exam.answers),
            durationSec,
            timeLimitSec: exam.timeLimitSec,
            timedOut,
            startedAt: exam.startedAt,
            finishedAt: finishedAt.toISOString(),
          };
          const taskTypes: TaskType[] = exam.mode === 'unit' ? ['unitTest'] : ['mockExam', 'review'];
          set({
            activeExam: null,
            attempts: [attempt, ...get().attempts],
            sessions: logSession(Math.max(1, Math.round(durationSec / 60)), 'exam', exam.courseId),
            tasks: completeMatchingTask(
              (t) =>
                taskTypes.includes(t.type) &&
                (exam.mode === 'unit' ? t.unitId === exam.unitId : !exam.courseId || t.courseId === exam.courseId),
            ),
          });
          return attempt.id;
        },
        discardExam: () => set({ activeExam: null }),

        createPlan: ({ examDate, courseIds, dailyMinutes, goal }) => {
          const s = get();
          const planId = uid('p_');
          const courses = s.courses.filter((c) => courseIds.includes(c.id));
          const result = generatePlan({
            planId,
            today: toDateKey(),
            examDate,
            dailyMinutes,
            courses,
            completedUnitIds: new Set(Object.keys(s.completedUnits)),
            coursesWithCards: new Set(s.flashcards.map((f) => f.courseId)),
            makeId: () => uid('t_'),
          });
          set({
            plan: {
              id: planId,
              examDate,
              courseIds,
              dailyMinutes,
              goal: goal.trim(),
              overloaded: result.overloaded,
              createdAt: new Date().toISOString(),
            },
            tasks: result.tasks,
            // Tasks from an older plan are replaced; their logged minutes stay in history.
            sessions: s.sessions.map((x) => (x.taskId ? { ...x, taskId: null } : x)),
            profile: s.profile ? { ...s.profile, examDate } : s.profile,
          });
          return { overloaded: result.overloaded };
        },
        setTaskDone: (taskId, done) => {
          const s = get();
          const task = s.tasks.find((t) => t.id === taskId);
          if (!task || task.done === done) return;
          const now = new Date().toISOString();
          const tasks = s.tasks.map((t) => (t.id === taskId ? { ...t, done, doneAt: done ? now : null } : t));
          const completedUnits = { ...s.completedUnits };
          if (task.type === 'read' && task.unitId) {
            if (done) completedUnits[task.unitId] = completedUnits[task.unitId] ?? now;
            else delete completedUnits[task.unitId];
          }
          set({
            tasks,
            completedUnits,
            sessions: done
              ? logSession(task.minutes, 'task', task.courseId, task.id)
              : s.sessions.filter((x) => x.taskId !== taskId),
          });
        },
        deletePlan: () =>
          set({
            plan: null,
            tasks: [],
            sessions: get().sessions.map((x) => (x.taskId ? { ...x, taskId: null } : x)),
          }),

        addChatMessage: (message) => set({ chat: [...get().chat, message].slice(-CHAT_LIMIT) }),
        clearChat: () => set({ chat: [], tutorFailedText: null }),
        setTutorContext: (tutorContext) => set({ tutorContext }),
      };
    },
    {
      name: 'aof-rota-store',
      version: 2,
      // v1 stored a name and a program; v2 keeps no personal data, so those fields are dropped.
      migrate: (persisted, version) => {
        const state = persisted as Partial<AppData> & { profile?: (Profile & { name?: string; program?: string }) | null };
        if (version < 2 && state.profile) {
          const { examLabel, examDate, dailyGoalMinutes, createdAt } = state.profile;
          state.profile = { examLabel, examDate, dailyGoalMinutes, createdAt };
        }
        return state as AppData;
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s): AppData => ({
        profile: s.profile,
        themeMode: s.themeMode,
        courses: s.courses,
        completedUnits: s.completedUnits,
        notes: s.notes,
        materials: s.materials,
        flashcards: s.flashcards,
        activeExam: s.activeExam,
        attempts: s.attempts,
        plan: s.plan,
        tasks: s.tasks,
        sessions: s.sessions,
        chat: s.chat,
        tutorContext: s.tutorContext,
      }),
      // Runs after success and after a storage error alike, so the splash never hangs.
      onRehydrateStorage: () => () => useAppStore.setState({ hydrated: true }),
    },
  ),
);

/** Non-reactive read for event handlers. */
export const getApp = () => useAppStore.getState();
