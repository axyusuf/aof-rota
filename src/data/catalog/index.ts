/**
 * Anadolu Üniversitesi Açıköğretim course catalog.
 *
 * Built by `scripts/build-catalog.mjs` from the university's public Academic Information Package
 * (abp.anadolu.edu.tr): programs, their courses per semester (code, name, ECTS) and each course's
 * weekly syllabus topics, which become the course's units. Only factual catalog data is used;
 * no textbook content. Units listed before the syllabus' "Ara Sınav" week are midterm scope.
 */
import type { Course, ExamScope, Unit } from '@/types/models';
import { courseAccentKeys, type CourseAccent } from '@/theme/tokens';

import raw from './anadolu-aof.json';

export type ProgramLevel = 'onlisans' | 'lisans';
export type CourseKind = 'zorunlu' | 'secmeli' | 'dil';

interface CatalogFile {
  source: string;
  fetchedAt: string;
  programs: {
    id: string;
    name: string;
    level: ProgramLevel;
    passive: boolean;
    semesters: { n: number; courses: { code: string; type: CourseKind }[] }[];
  }[];
  /** code -> [name, ects, aim, units as [title, 1 = midterm | 0 = final | null]] */
  courses: Record<string, [string, number | null, string, [string, 0 | 1 | null][]]>;
}

const data = raw as unknown as CatalogFile;

export interface CatalogProgram {
  id: string;
  name: string;
  level: ProgramLevel;
  passive: boolean;
  semesters: { n: number; courses: { code: string; type: CourseKind }[] }[];
  courseCount: number;
}

export interface CatalogCourse {
  code: string;
  name: string;
  ects: number | null;
  aim: string;
  units: { title: string; scope: ExamScope | null }[];
}

export const CATALOG_SOURCE = data.source;
export const CATALOG_FETCHED_AT = data.fetchedAt;

export const PROGRAMS: CatalogProgram[] = data.programs
  .map((p) => ({ ...p, courseCount: p.semesters.reduce((n, s) => n + s.courses.length, 0) }))
  .sort((a, b) => Number(a.passive) - Number(b.passive) || a.name.localeCompare(b.name, 'tr'));

export function getProgram(id: string): CatalogProgram | undefined {
  return PROGRAMS.find((p) => p.id === id);
}

export function getCatalogCourse(code: string): CatalogCourse | undefined {
  const c = data.courses[code];
  if (!c) return undefined;
  const [name, ects, aim, units] = c;
  return {
    code,
    name,
    ects,
    aim,
    units: units.map(([title, mid]) => ({ title, scope: mid === 1 ? 'midterm' : mid === 0 ? 'final' : null })),
  };
}

const ascii = (s: string) =>
  s
    .replace(/[İI]/g, 'I')
    .replace(/[ıi]/g, 'i')
    .replace(/[Şş]/g, (m) => (m === 'Ş' ? 'S' : 's'))
    .replace(/[Ğğ]/g, (m) => (m === 'Ğ' ? 'G' : 'g'))
    .replace(/[Üü]/g, (m) => (m === 'Ü' ? 'U' : 'u'))
    .replace(/[Öö]/g, (m) => (m === 'Ö' ? 'O' : 'o'))
    .replace(/[Çç]/g, (m) => (m === 'Ç' ? 'C' : 'c'));

/** Stable local id for a catalog course, e.g. BİL113U -> aof-bil113u. */
export function catalogCourseId(code: string): string {
  return `aof-${ascii(code).toLowerCase()}`;
}

function accentFor(code: string): CourseAccent {
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return courseAccentKeys[h % courseAccentKeys.length];
}

/** Courses without a published syllabus start with 8 numbered units the student can rename. */
const FALLBACK_UNITS = 8;

export function buildCourseFromCatalog(code: string, semester: number | null = null): Course | null {
  const c = getCatalogCourse(code);
  if (!c) return null;
  const id = catalogCourseId(code);
  const source = c.units.length ? c.units : Array.from({ length: FALLBACK_UNITS }, (_, i) => ({ title: `Ünite ${i + 1}`, scope: null }));
  const units: Unit[] = source.map((u, i) => ({
    id: `${id}-u${i + 1}`,
    courseId: id,
    order: i + 1,
    title: u.title,
    summary: '',
    keyPoints: [],
    scope: u.scope,
    isDemo: false,
  }));
  return {
    id,
    code: c.code,
    name: c.name,
    accent: accentFor(code),
    units,
    catalogCode: c.code,
    aim: c.aim,
    semester,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
}

const norm = (s: string) => ascii(s).toLocaleLowerCase('tr-TR');

/** Search all catalog courses by name or code (accent- and case-insensitive). */
export function searchCatalog(query: string, limit = 40): CatalogCourse[] {
  const q = norm(query.trim());
  if (q.length < 2) return [];
  const out: CatalogCourse[] = [];
  for (const code of Object.keys(data.courses)) {
    const name = data.courses[code][0];
    if (norm(code).includes(q) || norm(name).includes(q)) {
      const c = getCatalogCourse(code);
      if (c) out.push(c);
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function searchPrograms(query: string): CatalogProgram[] {
  const q = norm(query.trim());
  if (!q) return PROGRAMS;
  return PROGRAMS.filter((p) => norm(p.name).includes(q));
}
