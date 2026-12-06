/**
 * Form schemas. Messages are i18n keys (optionally `key|param=value`), translated by
 * `FormTextField` so validation copy lives with the rest of the UI text.
 */
import { z } from 'zod';

import { parseDateInput, toDateKey } from '@/lib/date';
import { courseAccentKeys, type CourseAccent } from '@/theme/tokens';

const required = 'validation.required';
const text = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, required)
    .min(min, `validation.tooShort|min=${min}`)
    .max(max, `validation.tooLong|max=${max}`);

const optionalText = (max: number) => z.string().trim().max(max, `validation.tooLong|max=${max}`);

const minutesField = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v) && Number(v) >= min && Number(v) <= max, `validation.minutesRange|min=${min}|max=${max}`);

const futureDate = z
  .string()
  .trim()
  .min(1, required)
  .refine((v) => parseDateInput(v) !== null, 'validation.date')
  .refine((v) => {
    const key = parseDateInput(v);
    return key === null || key > toDateKey();
  }, 'validation.dateFuture');

const optionalFutureDate = z
  .string()
  .trim()
  .refine((v) => v === '' || parseDateInput(v) !== null, 'validation.date')
  .refine((v) => {
    const key = parseDateInput(v);
    return v === '' || key === null || key > toDateKey();
  }, 'validation.dateFuture');

export const onboardingSchema = z.object({
  name: text(2, 40),
  program: optionalText(60),
  examLabel: optionalText(40),
  examDate: optionalFutureDate,
  dailyGoal: minutesField(15, 480),
});
export type OnboardingForm = z.infer<typeof onboardingSchema>;

export const profileSchema = onboardingSchema;
export type ProfileForm = OnboardingForm;

export const courseSchema = z.object({
  name: text(2, 80),
  code: text(2, 16),
  accent: z.enum(courseAccentKeys as [CourseAccent, ...CourseAccent[]]),
  units: z
    .string()
    .refine((v) => v.split('\n').some((line) => line.trim().length > 0), 'validation.unitsRequired'),
});
export type CourseForm = z.infer<typeof courseSchema>;

export function splitUnitTitles(value: string): string[] {
  return value
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 30);
}

export const noteSchema = z.object({
  title: text(1, 80),
  body: text(1, 4000),
});
export type NoteForm = z.infer<typeof noteSchema>;

export const materialSchema = z.object({
  title: text(2, 80),
  url: z
    .string()
    .trim()
    .min(1, required)
    .refine((v) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v), 'validation.url'),
  kind: z.enum(['link', 'pdf', 'video']),
});
export type MaterialForm = z.infer<typeof materialSchema>;

export const flashcardSchema = z.object({
  courseId: z.string().min(1, required),
  unitId: z.string(),
  front: text(1, 200),
  back: text(1, 500),
});
export type FlashcardForm = z.infer<typeof flashcardSchema>;

export const planSchema = z.object({
  examDate: futureDate,
  courseIds: z.array(z.string()).min(1, 'validation.coursesRequired'),
  dailyMinutes: minutesField(15, 480),
  goal: optionalText(120),
});
export type PlanForm = z.infer<typeof planSchema>;

export const authSchema = z.object({
  email: z.string().trim().min(1, required).email('auth.emailInvalid'),
  password: z.string().min(8, 'auth.passwordMin'),
});
export type AuthForm = z.infer<typeof authSchema>;
