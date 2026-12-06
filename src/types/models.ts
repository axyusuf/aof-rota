import type { CourseAccent } from '@/theme/tokens';

/** Calendar day in local time, formatted `YYYY-MM-DD`. */
export type DateKey = string;

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Unit {
  id: string;
  courseId: string;
  order: number;
  title: string;
  summary: string;
  keyPoints: string[];
  isDemo: boolean;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  accent: CourseAccent;
  units: Unit[];
  isDemo: boolean;
  createdAt: string;
}

export interface Question {
  id: string;
  courseId: string;
  unitId: string;
  question: string;
  options: string[];
  /** Index into `options`. */
  correctAnswer: number;
  explanation: string;
  difficulty: Difficulty;
  isDemo: boolean;
}

export interface Note {
  id: string;
  courseId: string;
  unitId: string | null;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export type MaterialKind = 'link' | 'pdf' | 'video';

export interface Material {
  id: string;
  courseId: string;
  title: string;
  url: string;
  kind: MaterialKind;
  isDemo: boolean;
  createdAt: string;
}

export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

export interface Flashcard {
  id: string;
  courseId: string;
  unitId: string | null;
  front: string;
  back: string;
  box: LeitnerBox;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  reviewCount: number;
  isDemo: boolean;
  createdAt: string;
}

export type ExamMode = 'unit' | 'course' | 'mixed' | 'ai';

export interface ExamSession {
  id: string;
  title: string;
  mode: ExamMode;
  courseId: string | null;
  unitId: string | null;
  questions: Question[];
  answers: (number | null)[];
  current: number;
  timeLimitSec: number;
  startedAt: string;
}

export interface ExamAttempt {
  id: string;
  title: string;
  mode: ExamMode;
  courseId: string | null;
  unitId: string | null;
  questions: Question[];
  answers: (number | null)[];
  correct: number;
  wrong: number;
  empty: number;
  scorePct: number;
  durationSec: number;
  timeLimitSec: number;
  timedOut: boolean;
  startedAt: string;
  finishedAt: string;
}

export type TaskType = 'read' | 'unitTest' | 'flashcards' | 'mockExam' | 'review';

export interface StudyTask {
  id: string;
  planId: string;
  date: DateKey;
  type: TaskType;
  courseId: string;
  unitId: string | null;
  minutes: number;
  done: boolean;
  doneAt: string | null;
}

export interface StudyPlan {
  id: string;
  examDate: DateKey;
  courseIds: string[];
  dailyMinutes: number;
  goal: string;
  overloaded: boolean;
  createdAt: string;
}

export type SessionSource = 'task' | 'exam' | 'flashcards' | 'unit';

export interface StudySession {
  id: string;
  date: DateKey;
  minutes: number;
  source: SessionSource;
  courseId: string | null;
  /** Set when the minutes came from checking off a plan task, so unchecking can undo them. */
  taskId: string | null;
  at: string;
}

/**
 * Study preferences only. The app deliberately stores no personal data (no name, birth date,
 * school number); a "profile" exists once the student has picked their courses.
 */
export interface Profile {
  examLabel: string;
  examDate: DateKey | null;
  dailyGoalMinutes: number;
  createdAt: string;
}

export interface AiAction {
  label: string;
  href: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  quiz?: Question[];
  actions?: AiAction[];
  isMock?: boolean;
  failed?: boolean;
  createdAt: string;
}

export interface TutorContext {
  courseId: string | null;
  unitId: string | null;
}

export type ThemeMode = 'system' | 'dark' | 'light';
