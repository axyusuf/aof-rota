import { DEMO_QUESTIONS } from '@/data/demo/questions';
import { diffDays, formatDateLong, toDateKey } from '@/lib/date';
import { shuffle } from '@/lib/examScoring';
import type { Course, Profile, Question, Unit } from '@/types/models';

import { detectIntent, overlapScore, parseWrongAnswerPrompt, requestedQuestionCount } from './intent';
import type { AiProvider, TutorReply, TutorRequest } from './types';

export interface TutorKnowledge {
  courses: Course[];
  completedUnits: Record<string, string>;
  profile: Profile | null;
  questions?: Question[];
}

const firstSentences = (text: string, n: number) =>
  (text.match(/[^.!?]+[.!?]+/g) ?? [text]).slice(0, n).join(' ').trim();

const examHref = (courseId: string, unitId?: string) =>
  unitId ? `/exam/setup?courseId=${courseId}&unitId=${unitId}` : `/exam/setup?courseId=${courseId}`;

/**
 * On-device demo tutor. It answers from the sample course content only and labels every reply
 * as mock. The same `AiProvider` interface is implemented by the Edge Function client, so the
 * chat screen does not change when a real model is connected.
 */
export class MockAiProvider implements AiProvider {
  readonly kind = 'mock' as const;

  constructor(
    private readonly getKnowledge: () => TutorKnowledge,
    private readonly delayMs = 700,
  ) {}

  async send(request: TutorRequest): Promise<TutorReply> {
    await new Promise((r) => setTimeout(r, this.delayMs + Math.random() * 500));
    return { ...this.answer(request), isMock: true };
  }

  answer(request: TutorRequest): Omit<TutorReply, 'isMock'> {
    const kb = this.getKnowledge();
    const bank = kb.questions ?? DEMO_QUESTIONS;
    const message = request.messages.filter((m) => m.role === 'user').at(-1)?.content ?? '';
    const intent = detectIntent(message);
    const { course, unit } = this.resolveTopic(kb, request, message);

    switch (intent) {
      case 'wrongAnswer':
        return this.explainWrong(message, bank, kb);
      case 'plan':
        return this.plan(kb);
      case 'quiz':
        return this.quiz(message, bank, course, unit);
      case 'summary':
        return unit ? this.summary(unit) : this.needTopic(kb, 'özetini çıkarabilmem');
      case 'example':
        return unit ? this.example(unit, bank) : this.needTopic(kb, 'örnek verebilmem');
      case 'explain':
        return unit ? this.explain(unit, course) : this.needTopic(kb, 'anlatabilmem');
      default:
        return unit ? this.explain(unit, course) : this.needTopic(kb, 'yardımcı olabilmem');
    }
  }

  private resolveTopic(kb: TutorKnowledge, request: TutorRequest, message: string): { course: Course | null; unit: Unit | null } {
    const ctxCourse = kb.courses.find((c) => c.id === request.context.course?.id) ?? null;
    const ctxUnit = ctxCourse?.units.find((u) => u.id === request.context.unit?.id) ?? null;
    if (ctxUnit) return { course: ctxCourse, unit: ctxUnit };

    // No unit picked: look for the unit whose title/summary best matches the question.
    const pool = ctxCourse ? [ctxCourse] : kb.courses;
    let best: { course: Course; unit: Unit; score: number } | null = null;
    for (const c of pool) {
      for (const u of c.units) {
        const score = overlapScore(message, `${u.title} ${u.summary} ${u.keyPoints.join(' ')}`) * 2 + overlapScore(message, u.title);
        if (score > 0 && (!best || score > best.score)) best = { course: c, unit: u, score };
      }
    }
    if (best) return { course: best.course, unit: best.unit };
    return { course: ctxCourse, unit: null };
  }

  private needTopic(kb: TutorKnowledge, what: string): Omit<TutorReply, 'isMock'> {
    const list = kb.courses.slice(0, 6).map((c) => `- **${c.name}** (${c.code})`).join('\n');
    return {
      markdown: [
        '## Hangi konu?',
        `Sana ${what} için bir ders ve ünite seçmen gerekiyor. Yukarıdaki **Konu** alanından seçebilir ya da ünitenin adını mesajına yazabilirsin.`,
        list ? `**Derslerin**\n${list}` : 'Henüz dersin yok. Derslerim sekmesinden bir ders ekleyerek başlayabilirsin.',
      ].join('\n\n'),
      actions: list ? undefined : [{ label: 'Ders ekle', href: '/course/new' }],
    };
  }

  private explain(unit: Unit, course: Course | null): Omit<TutorReply, 'isMock'> {
    if (!unit.summary) return this.noContent(unit);
    const points = unit.keyPoints.map((p) => `- ${p}`).join('\n');
    return {
      markdown: [
        `## ${unit.title}, basitçe`,
        firstSentences(unit.summary, 2),
        points ? `**Akılda tutman gerekenler**\n${points}` : '',
        '> İpucu: Bu konuyu bir arkadaşına 1 dakikada anlatmayı dene. Takıldığın yer, tekrar etmen gereken yerdir.',
      ]
        .filter(Boolean)
        .join('\n\n'),
      actions: course ? [{ label: 'Ünite testini çöz', href: examHref(course.id, unit.id) }] : undefined,
    };
  }

  private summary(unit: Unit): Omit<TutorReply, 'isMock'> {
    if (!unit.summary) return this.noContent(unit);
    const points = unit.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n');
    return {
      markdown: [`## Özet: ${unit.title}`, unit.summary, points ? `**Sınav öncesi son bakış**\n${points}` : '']
        .filter(Boolean)
        .join('\n\n'),
      actions: [{ label: 'Bu üniteden kart çalış', href: `/flashcards/review?courseId=${unit.courseId}` }],
    };
  }

  private example(unit: Unit, bank: Question[]): Omit<TutorReply, 'isMock'> {
    const q = shuffle(bank.filter((x) => x.unitId === unit.id))[0];
    if (!q) return this.explain(unit, null);
    return {
      markdown: [
        `## Örnekle: ${unit.title}`,
        `**Durum:** ${q.question}`,
        `**Cevap:** ${q.options[q.correctAnswer]}`,
        `**Neden?** ${q.explanation}`,
        '> Aynı mantığı kendi hayatından bir örnekle kurmaya çalış; kalıcı öğrenmenin en hızlı yolu budur.',
      ].join('\n\n'),
    };
  }

  private quiz(message: string, bank: Question[], course: Course | null, unit: Unit | null): Omit<TutorReply, 'isMock'> {
    const pool = unit ? bank.filter((q) => q.unitId === unit.id) : course ? bank.filter((q) => q.courseId === course.id) : bank;
    if (!pool.length) {
      return {
        markdown:
          '## Soru bankası boş\nBu konu için cihazda hazır soru yok. Demo modunda sorular örnek derslerden gelir. Gerçek AI bağlandığında her ünite için soru üretilebilecek.',
      };
    }
    const n = Math.min(requestedQuestionCount(message), pool.length);
    const quiz = shuffle(pool).slice(0, n);
    const scope = unit ? unit.title : course ? course.name : 'tüm derslerin';
    const count = (d: Question['difficulty']) => quiz.filter((q) => q.difficulty === d).length;
    const note = n < requestedQuestionCount(message) ? `\n\n> Bu kapsamda ${pool.length} soru vardı, hepsini ekledim.` : '';
    return {
      markdown: `## Mini test hazır\n**${scope}** için ${n} soruluk bir test hazırladım. Önerilen süre ${Math.ceil(n * 1.5)} dakika.\n\n- Kolay: ${count('easy')}\n- Orta: ${count('medium')}\n- Zor: ${count('hard')}${note}`,
      quiz,
    };
  }

  private plan(kb: TutorKnowledge): Omit<TutorReply, 'isMock'> {
    const today = toDateKey();
    const examDate = kb.profile?.examDate ?? null;
    const remaining = kb.courses.flatMap((c) => c.units.filter((u) => !kb.completedUnits[u.id]).map((u) => ({ c, u })));
    const goal = kb.profile?.dailyGoalMinutes ?? 60;
    const lines: string[] = ['## Sınava hazırlık planı'];
    if (!examDate) {
      lines.push('Sınav tarihini bilmeden gün gün plan çıkaramam. Plan ekranında tarihi gir; ünitelerini günlere otomatik dağıtayım.');
    } else {
      const days = Math.max(0, diffDays(today, examDate));
      const perDay = days > 2 ? Math.ceil(remaining.length / (days - 2)) : remaining.length;
      lines.push(
        `Sınavın **${formatDateLong(examDate)}** tarihinde, **${days} gün** kaldı. Bitirmen gereken **${remaining.length} ünite** var.`,
        `**Önerilen tempo**\n- Günde ${goal} dakika çalış.\n- Günde yaklaşık ${Math.max(1, perDay)} ünite: önce özeti oku, ardından ünite testini çöz.\n- Her günü 10 dakikalık kart tekrarıyla bitir.\n- Son 2 günü deneme sınavına ve yanlışlarına ayır.`,
      );
      const next = remaining.slice(0, 3).map(({ c, u }) => `1. ${u.title} (${c.code})`);
      if (next.length) lines.push(`**İlk sıradakiler**\n${next.join('\n')}`);
    }
    return { markdown: lines.join('\n\n'), actions: [{ label: 'Planı oluştur', href: '/plan/setup' }] };
  }

  private explainWrong(message: string, bank: Question[], kb: TutorKnowledge): Omit<TutorReply, 'isMock'> {
    const parsed = parseWrongAnswerPrompt(message);
    const q = parsed ? bank.find((x) => x.question === parsed.question) : undefined;
    if (!parsed || !q) {
      return {
        markdown:
          '## Yanlışını birlikte inceleyelim\nSorunun metnini, senin cevabını ve doğru cevabı yazarsan neden yanlış olduğunu açıklarım. En kolayı: sınav sonuç ekranındaki **AI ile açıkla** butonu.',
      };
    }
    const unit = kb.courses.flatMap((c) => c.units).find((u) => u.id === q.unitId);
    const point = unit?.keyPoints.find((p) => overlapScore(q.question + ' ' + q.explanation, p) > 0) ?? unit?.keyPoints[0];
    return {
      markdown: [
        '## Neden yanlış?',
        parsed.mine ? `Senin cevabın **"${parsed.mine}"**, doğru cevap ise **"${parsed.correct}"**.` : `Doğru cevap **"${parsed.correct}"**.`,
        `**Açıklama:** ${q.explanation}`,
        point ? `**Hatırla:** ${point}` : '',
        '> Bu soruyu bir karta dönüştür; birkaç gün sonra tekrar karşına çıksın.',
      ]
        .filter(Boolean)
        .join('\n\n'),
      actions: unit ? [{ label: 'Üniteyi aç', href: `/course/${unit.courseId}/unit/${unit.id}` }] : undefined,
    };
  }

  private noContent(unit: Unit): Omit<TutorReply, 'isMock'> {
    return {
      markdown: `## ${unit.title}\nBu ünite için cihazda hazır içerik yok. Demo modunda yalnızca örnek derslerin içeriğini kullanabiliyorum. Gerçek AI bağlandığında her konuyu anlatabileceğim.\n\n> Şimdilik ders notlarına kendi özetini ekleyebilirsin.`,
      actions: [{ label: 'Not ekle', href: `/course/${unit.courseId}/note` }],
    };
  }
}
