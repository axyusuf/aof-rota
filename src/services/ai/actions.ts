import { shuffle } from '@/lib/examScoring';
import type { Course, Question, Unit, WrongQuestionEntry } from '@/types/models';

import {
  AiError,
  callAi,
  cardsReplySchema,
  chatReplySchema,
  isRealAiEnabled,
  questionsReplySchema,
  unitReplySchema,
} from './client';
import type { TutorRequestContext } from './types';

export interface CaseSimulation {
  title: string;
  scenario: string;
  question: string;
  options: string[];
}

export interface CaseEvaluation {
  scorePct: number;
  summary: string;
  strengths: string;
  risks: string;
  recommendation: string;
}

function extractJson<T>(raw: string): T | null {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : raw).trim();
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

export function buildAiContext(course: Course | null, unit: Unit | null): TutorRequestContext {
  return {
    course: course
      ? { id: course.id, name: course.name, code: course.code, aim: course.aim }
      : null,
    unit: unit
      ? { id: unit.id, title: unit.title, summary: unit.summary, keyPoints: unit.keyPoints }
      : null,
  };
}

export function aiErrorKey(
  err: unknown,
): 'errors.aiOffline' | 'errors.aiDailyLimit' | 'errors.aiUnavailable' | 'errors.generic' {
  if (err instanceof AiError) {
    if (err.code === 'offline') return 'errors.aiOffline';
    if (err.code === 'daily_limit') return 'errors.aiDailyLimit';
    return 'errors.aiUnavailable';
  }
  return 'errors.generic';
}

export async function generateUnitSummary(
  course: Course,
  unit: Unit,
): Promise<{ summary: string; keyPoints: string[] }> {
  return callAi('unit', { context: buildAiContext(course, unit) }, unitReplySchema);
}

export async function generateQuestions(
  course: Course,
  unit: Unit | null,
  count: number,
): Promise<Question[]> {
  const res = await callAi(
    'questions',
    { context: buildAiContext(course, unit), count },
    questionsReplySchema,
  );
  return res.questions;
}

export async function generateCards(
  course: Course,
  unit: Unit,
  count = 8,
): Promise<{ front: string; back: string }[]> {
  const res = await callAi(
    'cards',
    { context: buildAiContext(course, unit), count },
    cardsReplySchema,
  );
  return res.cards;
}

export async function generateCaseSimulation(
  course: Course,
  unit: Unit | null,
): Promise<CaseSimulation> {
  const topic = unit ? `${course.name} — ${unit.title}` : course.name;
  const fallback: CaseSimulation = {
    title: `${unit?.title ?? course.name} Saha Krizi`,
    scenario: `${course.name} kapsamında bir kurumda ${unit?.title ?? 'temel süreçler'} ile ilgili beklenmedik bir operasyonel tıkanıklık yaşandı. Ekip içi iletişim aksıyor, paydaşlar acil çözüm bekliyor ve mevcut kaynaklar sınırlı. İlk 24 saat içinde hem yasal/teorik çerçeveye uygun hem de sürdürülebilir bir müdahale planı oluşturman gerekiyor.`,
    question: 'Bu kriz anında öncelikli yönetim kararın ne olur?',
    options: [
      'Kök neden analizi yapıp paydaşlarla acil koordinasyon toplantısı düzenlemek ve geçici görev dağılımı çıkarmak',
      'Mevcut prosedürleri askıya alıp tüm kararları tek merkezden hızlıca uygulamak',
      'Süreci gözlemleyip haftalık olağan değerlendirme toplantısına kadar beklemek',
    ],
  };

  if (!isRealAiEnabled) return fallback;

  const prompt = [
    `Konu: ${topic}.`,
    'AÖF sınav müfredatına uygun 3-4 cümlelik gerçekçi bir yönetim/saha krizi vaka senaryosu üret.',
    'Yanıtı SADECE şu JSON şemasında ver:',
    '{"title":"Kısa başlık","scenario":"3-4 cümlelik kriz senaryosu","question":"Karar sorusu","options":["Seçenek 1","Seçenek 2","Seçenek 3"]}',
  ].join('\n');

  const res = await callAi(
    'chat',
    { context: buildAiContext(course, unit), messages: [{ role: 'user', content: prompt }] },
    chatReplySchema,
  );
  const parsed = extractJson<Partial<CaseSimulation>>(res.markdown);
  if (parsed?.scenario && parsed?.question && Array.isArray(parsed.options) && parsed.options.length >= 2) {
    return {
      title: parsed.title || fallback.title,
      scenario: parsed.scenario,
      question: parsed.question,
      options: parsed.options.slice(0, 4),
    };
  }
  return fallback;
}

export async function evaluateCaseDecision(
  course: Course,
  unit: Unit | null,
  simulation: CaseSimulation,
  decision: string,
): Promise<CaseEvaluation> {
  const fallback: CaseEvaluation = {
    scorePct: 78,
    summary: 'Kararın temel yönetim ilkeleriyle uyumlu ve kriz anında uygulanabilir bir yaklaşım sunuyor.',
    strengths: 'Sorunun kaynağına odaklanman ve paydaş koordinasyonunu gözetmen güçlü bir adım.',
    risks: 'Zaman baskısı altında kısa vadeli aksiyon takvimi netleştirilmezse uygulama gecikebilir.',
    recommendation: `${unit?.title ?? course.name} çerçevesinde ölçülebilir hedefler ve net sorumluluk matrisi ekleyerek kararını güçlendirebilirsin.`,
  };

  if (!isRealAiEnabled) return fallback;

  const prompt = [
    `Vaka: ${simulation.scenario}`,
    `Soru: ${simulation.question}`,
    `Öğrencinin Kararı: ${decision}`,
    'Bu kararı dersin teorik ilkelerine göre değerlendir. Yanıtı SADECE şu JSON şemasında ver:',
    '{"scorePct":85,"summary":"1-2 cümle genel değerlendirme","strengths":"Güçlü yönler","risks":"Olası riskler","recommendation":"Gelişim önerisi"}',
  ].join('\n');

  const res = await callAi(
    'chat',
    { context: buildAiContext(course, unit), messages: [{ role: 'user', content: prompt }] },
    chatReplySchema,
  );
  const parsed = extractJson<Partial<CaseEvaluation>>(res.markdown);
  if (parsed?.summary && parsed?.strengths) {
    return {
      scorePct: typeof parsed.scorePct === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.scorePct))) : 80,
      summary: parsed.summary,
      strengths: parsed.strengths,
      risks: parsed.risks || fallback.risks,
      recommendation: parsed.recommendation || fallback.recommendation,
    };
  }
  return { ...fallback, summary: res.markdown.slice(0, 280) || fallback.summary };
}

export async function generateWeakTopicRescueQuestions(
  courses: Course[],
  wrongList: WrongQuestionEntry[],
  count = 5,
): Promise<{ course: Course; unit: Unit | null; questions: Question[] }> {
  const sorted = [...wrongList].sort((a, b) => b.wrongCount - a.wrongCount);
  const firstWrong = sorted[0]?.question;
  const targetCourse =
    courses.find((c) => c.id === firstWrong?.courseId) ?? courses[0];

  if (!targetCourse) {
    throw new AiError('not_configured');
  }

  const weakUnitIds = new Set(sorted.map((w) => w.question.unitId));
  const weakUnits = targetCourse.units.filter((u) => weakUnitIds.has(u.id));
  const primaryUnit = weakUnits[0] ?? targetCourse.units[0] ?? null;

  const weakTopics = Array.from(
    new Set(
      sorted.slice(0, 6).map((w) => {
        const c = courses.find((x) => x.id === w.question.courseId);
        const u = c?.units.find((x) => x.id === w.question.unitId);
        return u ? `${u.title}: ${w.question.question.slice(0, 70)}` : w.question.question.slice(0, 70);
      }),
    ),
  );

  if (!isRealAiEnabled) {
    return {
      course: targetCourse,
      unit: primaryUnit,
      questions: shuffle(sorted.map((w) => w.question)).slice(0, count),
    };
  }

  const rescueUnit: Unit = {
    id: primaryUnit?.id ?? `${targetCourse.id}-rescue`,
    courseId: targetCourse.id,
    order: primaryUnit?.order ?? 1,
    title: weakUnits.length > 0 ? weakUnits.map((u) => u.title).join(', ') : 'Zayıf Konular Kurtarma',
    summary: `Öğrencinin önceki testlerde hata yaptığı konular: ${weakTopics.join(' | ')}`,
    keyPoints: weakTopics,
    isDemo: false,
  };

  const questions = await generateQuestions(targetCourse, rescueUnit, count);
  return { course: targetCourse, unit: primaryUnit, questions };
}
