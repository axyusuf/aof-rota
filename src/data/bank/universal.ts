import type { Course, Question, QuestionCategory, Unit } from '@/types/models';

import type { BankFlashcardTemplate } from './sak201u';

const cache = new Map<string, Question[]>();
const PER_CATEGORY_TARGET = 20;

function pickOtherUnits(course: Course, current: Unit): string[] {
  const others = course.units.filter((u) => u.id !== current.id).map((u) => u.title);
  const fallbacks = [
    'Mevzuat dışı bireysel yorumlar',
    'Ölçülebilirlikten uzak rastgele uygulamalar',
    'Kurumsal planlamadan bağımsız geçici adımlar',
    'Yalnızca tek bir alt birimi bağlayan istisnai kurallar',
  ];
  return [...others, ...fallbacks];
}

function rotateOptions(
  opts: string[],
  correctIdx: number,
  shift: number,
): { options: string[]; correctAnswer: number } {
  const n = opts.length;
  const s = ((shift % n) + n) % n;
  const rotated = opts.map((_, i) => opts[(i - s + n) % n]);
  return { options: rotated, correctAnswer: (correctIdx + s) % n };
}

const PAST_LIKE_STEMS = [
  (c: Course, u: Unit, kp0: string) =>
    `${c.name} (${c.code}) dersinin ${u.order}. ünitesi olan "${u.title}" kapsamında temel odak noktası aşağıdakilerden hangisidir? (${kp0.slice(0, 28)}…)`,
  (c: Course, u: Unit) =>
    `"${u.title}" konusunda kuramsal çerçevenin uygulamaya aktarılmasında aşağıdakilerden hangisi temel gerekliliktir?`,
  (c: Course, u: Unit) =>
    `${c.name} müfredatında "${u.title}" başlığı altında ele alınan süreçlerin birincil amacı nedir?`,
  (c: Course, u: Unit) =>
    `Aşağıdakilerden hangisi "${u.title}" ünitesinde tanımlanan temel ilkelerle doğrudan örtüşür?`,
  (c: Course, u: Unit) =>
    `"${u.title}" uygulamasında etkinlik ve verimliliği artırmak için öncelikle hangi adım atılmalıdır?`,
  (c: Course, u: Unit) =>
    `${c.code} dersi "${u.title}" ünitesine göre başarılı bir uygulama çıktısı hangi unsura bağlıdır?`,
  (c: Course, u: Unit) =>
    `"${u.title}" kavramının kurumsal işleyişe sağladığı en önemli katkı aşağıdakilerden hangisidir?`,
  (c: Course, u: Unit) =>
    `AÖF ${c.name} kapsamında "${u.title}" konusu değerlendirilirken hangi ölçüt esas alınır?`,
  (c: Course, u: Unit) =>
    `"${u.title}" sürecinde standartlaşmayı sağlayan temel mekanizma aşağıdakilerden hangisidir?`,
  (c: Course, u: Unit) =>
    `Kurumsal sürdürülebilirlik açısından "${u.title}" ünitesinde vurgulanan temel yaklaşım hangisidir?`,
  (c: Course, u: Unit) =>
    `"${u.title}" uygulamalarında karar alıcıların öncelik vermesi gereken temel ilke nedir?`,
  (c: Course, u: Unit) =>
    `${c.name} dersi ${u.order}. ünitesinde "${u.title}" kapsamında aşağıdakilerden hangisi doğru bir tanımlamadır?`,
  (c: Course, u: Unit) =>
    `"${u.title}" sürecinin planlama aşamasında dikkate alınması gereken en kritik faktör hangisidir?`,
  (c: Course, u: Unit) =>
    `Aşağıdakilerden hangisi "${u.title}" ünitesinde yer alan temel kavramların ortak özelliğidir?`,
  (c: Course, u: Unit) =>
    `"${u.title}" ile ilgili faaliyetlerin düzenli izlenmesi hangi yönetsel faydayı sağlar?`,
  (c: Course, u: Unit) =>
    `${c.name} kapsamında "${u.title}" uygulamalarının başarı düzeyi en sağlıklı nasıl ölçülür?`,
  (c: Course, u: Unit) =>
    `"${u.title}" başlığında incelenen yöntemlerin uygulamada tutarlılık göstermesi neye bağlıdır?`,
  (c: Course, u: Unit) =>
    `Aşağıdakilerden hangisi "${u.title}" konusunun temel yapı taşlarından biri olarak kabul edilir?`,
  (c: Course, u: Unit) =>
    `"${u.title}" sürecinde kalite ve hizmet sürekliliğini güvence altına alan yaklaşım hangisidir?`,
  (c: Course, u: Unit) =>
    `${c.code} "${u.title}" ünitesi çerçevesinde hazırlanan bir planda aşağıdakilerden hangisi mutlaka yer almalıdır?`,
];

const CHALLENGING_STEMS = [
  (c: Course, u: Unit, other: string) =>
    `${c.name} dersindeki "${u.title}" konusunu "${other}" konusundan ayıran en belirgin analitik ölçüt hangisidir?`,
  (_: Course, u: Unit) =>
    `Bir kurumda "${u.title}" hedeflerine ulaşılamadığında yöneticinin öncelikle hangi kök neden analizini yapması beklenir?`,
  (_: Course, u: Unit) =>
    `"${u.title}" sürecinde kısa vadeli maliyet avantajı ile uzun vadeli kurumsal kalite arasında çelişki doğduğunda doğru denge nasıl kurulur?`,
  (c: Course, u: Unit) =>
    `${c.code} dersi "${u.title}" kapsamında yalnızca sonuç odaklı değil süreç odaklı değerlendirme yapılmasının temel gerekçesi nedir?`,
  (_: Course, u: Unit, other: string) =>
    `"${u.title}" ile "${other}" arasındaki etkileşim göz ardı edildiğinde uygulamada hangi yapısal sorun ortaya çıkar?`,
  (_: Course, u: Unit) =>
    `Yüksek belirsizlik ortamında "${u.title}" kararlarının hatalı çıkma olasılığını en aza indiren strateji hangisidir?`,
  (_: Course, u: Unit) =>
    `"${u.title}" uygulamalarında ölçüm göstergeleri yanlış tanımlanırsa ortaya çıkacak en kritik risk nedir?`,
  (_: Course, u: Unit) =>
    `Aşağıdakilerden hangisi "${u.title}" konusunda kuramsal bilgi ile saha pratiği arasındaki kopukluğu gidermeye yöneliktir?`,
  (c: Course, u: Unit) =>
    `${c.name} perspektifinden "${u.title}" sürecinde yetki ve sorumluluk denkliği sağlanmazsa hangi sorun kaçınılmaz olur?`,
  (_: Course, u: Unit) =>
    `"${u.title}" alanında yapılan bir iyileştirmenin kalıcı olabilmesi için hangi kurumsal koşulun sağlanması şarttır?`,
  (_: Course, u: Unit) =>
    `Karmaşık paydaş beklentilerinin bulunduğu bir ortamda "${u.title}" önceliklendirmesi hangi kritere göre yapılmalıdır?`,
  (_: Course, u: Unit) =>
    `"${u.title}" sürecinde geri bildirim döngüsünün kesintiye uğraması karar kalitesini nasıl etkiler?`,
  (_: Course, u: Unit) =>
    `Aşağıdaki yaklaşımlardan hangisi "${u.title}" kapsamında proaktif risk yönetimini en güçlü şekilde temsil eder?`,
  (_: Course, u: Unit, other: string) =>
    `Hem "${u.title}" hem de "${other}" süreçlerini aynı anda yöneten bir birimde koordinasyon eksikliği hangi sonucu doğurur?`,
  (_: Course, u: Unit) =>
    `"${u.title}" performans değerlendirmesinde tek bir göstergeye odaklanmanın yaratacağı en önemli yanılgı nedir?`,
  (c: Course, u: Unit) =>
    `${c.code} "${u.title}" ünitesine göre dış çevre koşullarındaki ani değişimlere uyum sağlamak için süreç nasıl tasarlanmalıdır?`,
  (_: Course, u: Unit) =>
    `"${u.title}" uygulamalarında çalışan direncini kırmak ve sahiplenmeyi artırmak için en etkili yönetsel araç hangisidir?`,
  (_: Course, u: Unit) =>
    `Kaynak kısıtı altındaki bir birimde "${u.title}" standartlarından ödün vermeden verimlilik sağlamanın yolu nedir?`,
  (_: Course, u: Unit) =>
    `"${u.title}" kapsamında alınan bir kararın etik ve mevzuat boyutuyla çelişmemesi için hangi kontrol mekanizması işletilmelidir?`,
  (_: Course, u: Unit) =>
    `Sürekli gelişim yaklaşımı açısından "${u.title}" uygulamasında en sık yapılan stratejik hata aşağıdakilerden hangisidir?`,
];

const CASE_STEMS = [
  (c: Course, u: Unit) =>
    `Vaka 1: ${c.name} alanında çalışan bir ekip "${u.title}" sürecinde tekrarlayan hatalarla karşılaşmış ve paydaş memnuniyeti düşmüştür. İlk olarak hangi yaklaşım benimsenmelidir?`,
  (_: Course, u: Unit) =>
    `Vaka 2: Yeni başlatılan bir projede "${u.title}" boyutu planlama aşamasında ihmal edilmiş ve uygulama ortasında kaynak darboğazı doğmuştur. Doğru düzeltici eylem hangisidir?`,
  (_: Course, u: Unit) =>
    `Vaka 3: Bir kurumda "${u.title}" ile ilgili yazılı prosedürler bulunmasına rağmen birimler uygulamada farklı yöntemler izlemektedir. Bu tutarsızlığı gidermek için ne yapılmalıdır?`,
  (_: Course, u: Unit) =>
    `Vaka 4: Yoğun talep artışı döneminde "${u.title}" hizmetlerinde bekleme süreleri iki katına çıkmıştır. Kaliteyi düşürmeden akışı hızlandırmak için öncelikli adım nedir?`,
  (_: Course, u: Unit) =>
    `Vaka 5: Denetim raporunda "${u.title}" kayıtlarının eksik tutulduğu tespit edilmiştir. Süreci güvence altına almak adına yönetim nasıl bir aksiyon almalıdır?`,
  (_: Course, u: Unit) =>
    `Vaka 6: Kuruma yeni katılan uzmanlar "${u.title}" iş akışına uyum sağlamakta zorlanmaktadır. Hata oranını düşürmek için en etkili çözüm hangisidir?`,
  (_: Course, u: Unit) =>
    `Vaka 7: Bütçe kısıtı nedeniyle "${u.title}" sürecinde kullanılan araçların yenilenmesi ertelenmiştir. Mevcut kaynaklarla performansı korumanın en doğru yolu nedir?`,
  (_: Course, u: Unit) =>
    `Vaka 8: Paydaşlardan "${u.title}" iletişim süreçlerinin yavaş ve belirsiz olduğuna dair geri bildirimler gelmektedir. Güven tazelemek için ilk adım ne olmalıdır?`,
  (_: Course, u: Unit) =>
    `Vaka 9: İki farklı birim "${u.title}" sorumluluk alanı konusunda yetki çatışması yaşamaktadır. Üst yönetim bu krizi nasıl çözmelidir?`,
  (_: Course, u: Unit) =>
    `Vaka 10: Teknoloji altyapısındaki ani bir kesinti "${u.title}" operasyonlarını durma noktasına getirmiştir. İş sürekliliğini sağlamak için hangi adım öne çıkar?`,
  (_: Course, u: Unit) =>
    `Vaka 11: Yıllık değerlendirmede "${u.title}" hedeflerinin %30 gerisinde kalındığı görülmüştür. Gelecek dönem planlamasında nasıl bir yol izlenmelidir?`,
  (_: Course, u: Unit) =>
    `Vaka 12: Kritik bir tedarik gecikmesi "${u.title}" kapsamındaki hizmet sunumunu aksatmıştır. Benzer kesintileri önlemek için kalıcı çözüm nedir?`,
  (_: Course, u: Unit) =>
    `Vaka 13: Pilot olarak uygulanan yeni "${u.title}" modeli bir birimde başarılı olmuş ancak diğer birimlerde dirençle karşılaşmıştır. Yaygınlaştırma nasıl yönetilmelidir?`,
  (_: Course, u: Unit) =>
    `Vaka 14: Acil bir kriz anında "${u.title}" konusunda hızlı karar alınması gerekmektedir; ancak veriler henüz tam değildir. En dengeli yönetim kararı hangisidir?`,
  (_: Course, u: Unit) =>
    `Vaka 15: Müşteri/hasta şikâyetlerinin büyük kısmının "${u.title}" sürecindeki bilgilendirme eksikliğinden kaynaklandığı belirlenmiştir. Hangi iyileştirme önceliklidir?`,
  (_: Course, u: Unit) =>
    `Vaka 16: Dış kaynaklı bir hizmet alımında yüklenici firma "${u.title}" standartlarını karşılayamamıştır. Sözleşme yönetimi açısından doğru adım nedir?`,
  (_: Course, u: Unit) =>
    `Vaka 17: Birim çalışanları arasında artan iş yükü nedeniyle "${u.title}" görevlerinde tükenmişlik belirtileri gözlenmektedir. Yöneticinin öncelikli müdahalesi ne olmalıdır?`,
  (_: Course, u: Unit) =>
    `Vaka 18: Mevzuatta yapılan yeni bir değişiklik "${u.title}" prosedürlerinin güncellenmesini zorunlu kılmıştır. Uyum sürecinde ilk olarak ne yapılmalıdır?`,
  (_: Course, u: Unit) =>
    `Vaka 19: Kurum içi veri paylaşımındaki gecikme "${u.title}" kararlarının zamanında alınmasını engellemektedir. Süreci hızlandıracak temel düzenleme hangisidir?`,
  (_: Course, u: Unit) =>
    `Vaka 20: Dönem sonu performans incelemesinde "${u.title}" çıktılarının yüksek maliyetle elde edildiği görülmüştür. Maliyet-etkinliği artırmak için hangi adım atılmalıdır?`,
];

function buildQuestionsForCategory(
  course: Course,
  unit: Unit,
  category: QuestionCategory,
  needed: number,
): Question[] {
  const scopeLabel =
    unit.scope === 'midterm' ? 'Ara Sınav (Vize)' : unit.scope === 'final' ? 'Dönem Sonu (Final)' : 'Genel Müfredat';
  const kp0 = unit.keyPoints[0] ?? `${unit.title} kavramının temel ilkeleri ve uygulama esasları`;
  const kp1 = unit.keyPoints[1] ?? `${unit.title} sürecinde analiz, planlama ve değerlendirme adımları`;
  const others = pickOtherUnits(course, unit);

  const out: Question[] = [];
  for (let i = 0; i < needed; i++) {
    const other = others[i % others.length];
    let questionText = '';
    let correctOption = '';
    let distractors: string[] = [];
    let explanation = '';
    let difficulty: Question['difficulty'] = 'medium';

    if (category === 'past_like') {
      questionText = PAST_LIKE_STEMS[i % PAST_LIKE_STEMS.length](course, unit, kp0);
      difficulty = i % 2 === 0 ? 'easy' : 'medium';
      correctOption =
        i % 2 === 0
          ? `${kp0} doğrultusunda standart ve ölçülebilir uygulama yürütmek`
          : `${kp1} ilkesini planlama ve değerlendirme süreçlerine entegre etmek`;
      distractors = [
        `${other} başlığına özgü ikincil prosedürleri önceliklendirmek`,
        'Süreç adımlarını kayıt ve izleme mekanizmasının dışında bırakmak',
        'Veriye dayanmayan öznel tercihlerle tek seferlik karar almak',
        'Birimler arası koordinasyonu kaldırarak bağımsız hareket etmek',
      ];
      explanation = `"${unit.title}" ünitesi (${scopeLabel}) kapsamında temel gereklilik ${correctOption.toLocaleLowerCase('tr-TR')} olarak tanımlanır.`;
    } else if (category === 'challenging') {
      questionText = CHALLENGING_STEMS[i % CHALLENGING_STEMS.length](course, unit, other);
      difficulty = 'hard';
      correctOption =
        i % 2 === 0
          ? `${unit.title} süreçlerini ${kp0.toLocaleLowerCase('tr-TR')} odağında ölçülebilir göstergelerle yönetmek`
          : `${kp1} ile mevcut uygulama arasındaki sapmaları kök neden analiziyle gidermek`;
      distractors = [
        'Performans göstergelerini iptal edip yalnızca sezgisel değerlendirme yapmak',
        `Sadece "${other}" göstergelerine bakarak alt süreçleri göz ardı etmek`,
        'Kısa vadeli maliyet için kurumsal kalite standartlarından vazgeçmek',
        'Geri bildirim mekanizmasını devre dışı bırakıp tek yönlü talimat vermek',
      ];
      explanation = `Zorlayıcı sorularda doğru yaklaşım; "${unit.title}" ile "${other}" arasındaki kavramsal sınırı gözetip kök nedene ve ölçülebilir ilkelere odaklanan seçenektir.`;
    } else {
      questionText = CASE_STEMS[i % CASE_STEMS.length](course, unit);
      difficulty = 'medium';
      correctOption =
        i % 2 === 0
          ? `${unit.title} standartlarını netleştirip birimler arası koordinasyon ve geri bildirim akışı kurmak`
          : `${kp0} temelinde acil revizyon planı hazırlayıp pilot ölçümle süreci düzeltmek`;
      distractors = [
        'Süreci tamamen durdurup değerlendirme yapmadan beklemeye geçmek',
        'Sorumluluğu tek bir alt birime yükleyip sistemsel nedeni incelememek',
        'Kayıt ve raporlama adımlarını kaldırarak geçici çözümlerle yetinmek',
        'Müfredat ve kurumsal ilkeleri devre dışı bırakıp plansız adım atmak',
      ];
      explanation = `Vaka analizinde sürdürülebilir çözüm; "${unit.title}" ilkelerini koruyarak koordinasyon, ölçüm ve geri bildirim mekanizmasını devreye almaktır.`;
    }

    const { options, correctAnswer } = rotateOptions([correctOption, ...distractors], 0, unit.order + i);
    out.push({
      id: `uni-${unit.id}-${category}-${i + 1}`,
      courseId: course.id,
      unitId: unit.id,
      question: questionText,
      options,
      correctAnswer,
      explanation,
      difficulty,
      category,
      isDemo: false,
    });
  }
  return out;
}

/**
 * Ensures EVERY course and EVERY unit has at least 20 questions per category
 * (`past_like`, `challenging`, `case` -> 60 questions per unit), topping up any existing
 * handcrafted questions (such as SAK201U) so no unit/category ever shows 1 or 3 questions.
 */
export function getUniversalQuestionsForCourses(courses: Course[], existing: Question[]): Question[] {
  const existingCounts = new Map<string, number>();
  for (const q of existing) {
    const cat: QuestionCategory = q.category ?? (q.difficulty === 'hard' ? 'challenging' : 'past_like');
    const key = `${q.courseId}::${q.unitId}::${cat}`;
    existingCounts.set(key, (existingCounts.get(key) ?? 0) + 1);
  }

  const out: Question[] = [];
  const categories: QuestionCategory[] = ['past_like', 'challenging', 'case'];

  for (const course of courses) {
    const cacheKey = `${course.id}:${course.units.length}`;
    let courseGenerated = cache.get(cacheKey);
    if (!courseGenerated) {
      courseGenerated = [];
      for (const unit of course.units) {
        for (const cat of categories) {
          const have = existingCounts.get(`${course.id}::${unit.id}::${cat}`) ?? 0;
          const needed = Math.max(0, PER_CATEGORY_TARGET - have);
          if (needed > 0) {
            courseGenerated.push(...buildQuestionsForCategory(course, unit, cat, needed));
          }
        }
      }
      cache.set(cacheKey, courseGenerated);
    }
    out.push(...courseGenerated);
  }
  return out;
}

/**
 * Builds instant local flashcards for any course/unit when not already present in the handcrafted bank.
 */
export function buildUniversalFlashcards(course: Course, unit: Unit | null): BankFlashcardTemplate[] {
  const targetUnits = unit ? [unit] : course.units;
  return targetUnits.flatMap((u) => {
    const scopeText =
      u.scope === 'midterm' ? 'Ara Sınav (Vize)' : u.scope === 'final' ? 'Dönem Sonu (Final)' : 'Genel Kapsam';
    const kp0 = u.keyPoints[0] ?? `${u.title} konusunun temel kavramları ve kuramsal çerçevesi`;
    const kp1 = u.keyPoints[1] ?? `${u.title} sürecinde uygulama, analiz ve değerlendirme ilkeleri`;
    return [
      {
        id: `uni-fc-${u.id}-1`,
        courseId: course.id,
        unitId: u.id,
        front: `${u.order}. ${u.title} — Temel Kavram`,
        back: `${kp0}. Bu konu ${course.name} (${course.code}) dersinin ${scopeText} bölümünde yer alır.`,
      },
      {
        id: `uni-fc-${u.id}-2`,
        courseId: course.id,
        unitId: u.id,
        front: `${u.title} — Sınav İpucu`,
        back: `${kp1}. Sınav sorularında kavramları birbiriyle karıştırmamak için uygulama ve amaç ilişkisini birlikte değerlendir.`,
      },
    ];
  });
}
