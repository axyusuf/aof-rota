/**
 * DEMO CONTENT. Written for this app as study examples. These are not official
 * university course materials or real exam questions, and every record is flagged `isDemo`.
 */
import type { Course, Material, Unit } from '@/types/models';
import type { CourseAccent } from '@/theme/tokens';

interface UnitSeed {
  title: string;
  summary: string;
  keyPoints: string[];
}

interface CourseSeed {
  id: string;
  code: string;
  name: string;
  accent: CourseAccent;
  units: UnitSeed[];
}

const SEED_DATE = '2026-01-01T09:00:00.000Z';

const seeds: CourseSeed[] = [
  {
    id: 'demo-tbt',
    code: 'DEMO-101',
    name: 'Temel Bilgi Teknolojileri',
    accent: 'indigo',
    units: [
      {
        title: 'Bilgisayarın Temel Bileşenleri',
        summary:
          'Bilgisayar, donanım (fiziksel parçalar) ve yazılımdan (programlar) oluşur. İşlemci (CPU) komutları yürütür, RAM çalışan programları geçici olarak tutar, depolama birimleri (HDD/SSD) verileri kalıcı olarak saklar. Giriş birimleri (klavye, fare) veri alır; çıkış birimleri (ekran, yazıcı) sonucu kullanıcıya iletir.',
        keyPoints: [
          'CPU, komutları işleyen ana birimdir.',
          'RAM geçicidir; elektrik kesilince içeriği silinir.',
          'HDD ve SSD verileri kalıcı olarak saklar.',
          '1 bayt = 8 bit.',
        ],
      },
      {
        title: 'İşletim Sistemleri',
        summary:
          'İşletim sistemi, donanım ile kullanıcı ve uygulamalar arasında köprü kuran temel yazılımdır. Belleği, işlemci zamanını, dosyaları ve çevre birimlerini yönetir. Windows, macOS ve Linux masaüstünde; Android ve iOS mobilde yaygındır. Sürücüler, işletim sisteminin donanımla iletişim kurmasını sağlar.',
        keyPoints: [
          'İşletim sistemi donanım kaynaklarını yönetir.',
          'Dosya uzantısı (.pdf, .docx) dosyanın türünü gösterir.',
          'Sürücü (driver), donanımla iletişimi sağlayan yazılımdır.',
        ],
      },
      {
        title: 'İnternet ve Ağlar',
        summary:
          'Ağ, birbirine bağlı cihazların veri paylaşmasıdır. LAN ev veya okul gibi yerel alanı, WAN geniş bir coğrafyayı kapsar; internet dünyanın en büyük WAN ağıdır. Ağdaki her cihazın bir IP adresi vardır. DNS, alan adlarını IP adreslerine çevirir. HTTPS, verilerin şifreli aktarıldığı web protokolüdür.',
        keyPoints: [
          'LAN yerel, WAN geniş alan ağıdır.',
          'DNS alan adını IP adresine çevirir.',
          'HTTPS bağlantının şifreli olduğunu gösterir.',
          'HTML web sayfalarının yapısını tanımlar.',
        ],
      },
      {
        title: 'Bilgi Güvenliği',
        summary:
          'Bilgi güvenliğinin üç temel ilkesi gizlilik, bütünlük ve erişilebilirliktir. Oltalama (phishing), sahte e-posta veya sitelerle bilgi çalmaya çalışır. Güçlü bir parola uzun, karmaşık ve her hesap için farklı olmalıdır; iki adımlı doğrulama ek bir koruma katmanı ekler. Düzenli yedekleme ve güncelleme, kötü amaçlı yazılımlara karşı temel önlemlerdir.',
        keyPoints: [
          'Gizlilik, bütünlük, erişilebilirlik.',
          'Oltalama sahte mesajlarla parola çalmaya çalışır.',
          'İki adımlı doğrulama ikinci bir kimlik kanıtı ister.',
          'Ayrı ortamda yedek, fidye yazılımına karşı en etkili önlemdir.',
        ],
      },
    ],
  },
  {
    id: 'demo-iktisat',
    code: 'DEMO-102',
    name: 'İktisada Giriş',
    accent: 'teal',
    units: [
      {
        title: 'Temel Kavramlar ve Kıtlık',
        summary:
          'İktisat, sınırsız insan ihtiyaçlarının kıt kaynaklarla nasıl karşılanacağını inceler. Kıtlık seçim yapmayı zorunlu kılar; bir seçimin fırsat maliyeti, vazgeçilen en iyi alternatiftir. Üretim faktörleri emek, sermaye, doğal kaynaklar ve girişimciliktir. Mikro iktisat bireyleri ve firmaları, makro iktisat ekonominin bütününü inceler.',
        keyPoints: [
          'Fırsat maliyeti = vazgeçilen en iyi alternatif.',
          'Üretim faktörleri: emek, sermaye, doğal kaynak, girişimcilik.',
          'Makro iktisat enflasyon, işsizlik, büyüme gibi konuları inceler.',
        ],
      },
      {
        title: 'Arz ve Talep',
        summary:
          'Talep yasasına göre, diğer koşullar sabitken fiyat arttıkça talep edilen miktar azalır. Arz yasasına göre fiyat arttıkça arz edilen miktar artar. Arz ve talep eğrilerinin kesiştiği noktada denge fiyatı ve miktarı oluşur. Fiyat dengenin üzerindeyse arz fazlası, altındaysa talep fazlası oluşur.',
        keyPoints: [
          'Fiyat ↑ → talep edilen miktar ↓.',
          'Fiyat ↑ → arz edilen miktar ↑.',
          'Denge: arz ve talep eğrilerinin kesişimi.',
          'Normal malda gelir artışı talep eğrisini sağa kaydırır.',
        ],
      },
      {
        title: 'Esneklik',
        summary:
          'Talebin fiyat esnekliği, fiyattaki yüzde değişmenin talep edilen miktarı yüzde kaç değiştirdiğini ölçer. Esneklik mutlak değerce 1’den büyükse talep esnek, 1’den küçükse esnek değildir, tam 1 ise birim esnektir. Zorunlu mallar genellikle esnek olmayan, ikamesi bol mallar esnek talebe sahiptir.',
        keyPoints: [
          'Esneklik = %Δ miktar / %Δ fiyat.',
          '|e| > 1 esnek, |e| < 1 esnek değil, |e| = 1 birim esnek.',
          'İkame mal sayısı arttıkça esneklik artar.',
        ],
      },
      {
        title: 'Piyasa Türleri',
        summary:
          'Tam rekabet piyasasında çok sayıda alıcı ve satıcı, homojen ürün ve serbest giriş-çıkış vardır; firmalar fiyatı kabul eder. Monopolde tek satıcı ve yüksek giriş engelleri bulunur. Oligopolde az sayıda büyük firma birbirinin kararlarını izler. Monopolcü rekabette çok sayıda firma farklılaştırılmış ürün satar.',
        keyPoints: [
          'Tam rekabet: firma fiyat kabul edicidir.',
          'Monopol: tek satıcı.',
          'Oligopol: az sayıda, birbirine bağımlı firma.',
          'Monopolcü rekabet: farklılaştırılmış ürün.',
        ],
      },
    ],
  },
  {
    id: 'demo-muhasebe',
    code: 'DEMO-103',
    name: 'Genel Muhasebe',
    accent: 'amber',
    units: [
      {
        title: 'Muhasebenin Temel Kavramları',
        summary:
          'Muhasebe, işletmenin parayla ifade edilebilen işlemlerini kaydeder, sınıflandırır, özetler ve raporlar. Kişilik kavramı işletme ile sahiplerinin ayrı kişiler olduğunu; süreklilik kavramı işletmenin süresiz faaliyet göstereceğini; parayla ölçülme kavramı yalnızca parayla ifade edilebilen işlemlerin kaydedileceğini; dönemsellik ise işletme ömrünün dönemlere bölünerek raporlanacağını anlatır.',
        keyPoints: [
          'İşlevler: kaydetme, sınıflandırma, özetleme, raporlama, yorumlama.',
          'Kişilik: işletme ≠ sahipleri.',
          'Süreklilik: işletmenin ömrü sınırsız kabul edilir.',
          'Dönemsellik: sonuçlar dönemler hâlinde raporlanır.',
        ],
      },
      {
        title: 'Bilanço ve Temel Denklik',
        summary:
          'Bilanço, işletmenin belirli bir tarihteki varlıklarını (aktif) ve bu varlıkların kaynaklarını (pasif) gösterir. Temel denklik: Varlıklar = Yabancı Kaynaklar + Özkaynaklar. Varlıklar dönen ve duran, yabancı kaynaklar kısa ve uzun vadeli olarak sınıflandırılır. Bilanço her zaman denktir.',
        keyPoints: [
          'Varlıklar = Yabancı Kaynaklar + Özkaynaklar.',
          'Bilanço belirli bir tarihin fotoğrafıdır.',
          'Kasa ve banka dönen varlıktır; bina ve taşıt duran varlıktır.',
        ],
      },
      {
        title: 'Hesap Kavramı ve Çift Taraflı Kayıt',
        summary:
          'Hesap, aynı türdeki işlemlerin izlendiği tablodur; sol tarafı borç, sağ tarafı alacak olarak adlandırılır. Çift taraflı kayıtta her işlem en az bir hesabın borcuna ve en az bir hesabın alacağına eşit tutarla yazılır. Aktif hesaplar borç tarafında, pasif hesaplar alacak tarafında artar. Kayıtlar yevmiye defterine tarih sırasıyla, büyük deftere hesap bazında geçirilir.',
        keyPoints: [
          'Sol taraf borç, sağ taraf alacak.',
          'Her işlemde borç toplamı = alacak toplamı.',
          'Aktif hesap borçta, pasif hesap alacakta artar.',
          'Yevmiye: tarih sırası; büyük defter: hesap bazında.',
        ],
      },
      {
        title: 'Gelir Tablosu',
        summary:
          'Gelir tablosu, işletmenin belirli bir dönemdeki gelir ve giderlerini ve bunların sonucunda oluşan kâr veya zararı gösterir. Kâr = Gelirler − Giderler. Brüt satış kârı, net satışlardan satışların maliyeti düşülerek bulunur. Bilanço bir anın fotoğrafı, gelir tablosu ise bir dönemin filmidir.',
        keyPoints: [
          'Dönem kârı = Gelirler − Giderler.',
          'Brüt satış kârı = Net satışlar − Satışların maliyeti.',
          'Gelir tablosu bir dönemi, bilanço bir anı gösterir.',
        ],
      },
    ],
  },
];

export const DEMO_COURSE_IDS = seeds.map((s) => s.id);

/** What the course picker shows: catalog entries the student can add to "Derslerim". */
export const COURSE_CATALOG = seeds.map((s) => ({
  id: s.id,
  code: s.code,
  name: s.name,
  accent: s.accent,
  unitCount: s.units.length,
  isDemo: true,
}));
export type CatalogEntry = (typeof COURSE_CATALOG)[number];

export function demoUnitId(courseId: string, order: number): string {
  return `${courseId}-u${order}`;
}

export function buildDemoCourses(): Course[] {
  return seeds.map((s) => ({
    id: s.id,
    code: s.code,
    name: s.name,
    accent: s.accent,
    isDemo: true,
    createdAt: SEED_DATE,
    units: s.units.map<Unit>((u, i) => ({
      id: demoUnitId(s.id, i + 1),
      courseId: s.id,
      order: i + 1,
      title: u.title,
      summary: u.summary,
      keyPoints: u.keyPoints,
      isDemo: true,
    })),
  }));
}

export function buildDemoMaterials(): Material[] {
  const m = (id: string, courseId: string, title: string, url: string): Material => ({
    id,
    courseId,
    title,
    url,
    kind: 'link',
    isDemo: true,
    createdAt: SEED_DATE,
  });
  return [
    m('demo-mat-1', 'demo-tbt', 'Vikipedi: İşletim sistemi', 'https://tr.wikipedia.org/wiki/%C4%B0%C5%9Fletim_sistemi'),
    m('demo-mat-2', 'demo-tbt', 'Vikipedi: Bilgi güvenliği', 'https://tr.wikipedia.org/wiki/Bilgi_g%C3%BCvenli%C4%9Fi'),
    m('demo-mat-3', 'demo-iktisat', 'Vikipedi: Arz ve talep', 'https://tr.wikipedia.org/wiki/Arz_ve_talep'),
    m('demo-mat-4', 'demo-iktisat', 'Vikipedi: Fırsat maliyeti', 'https://tr.wikipedia.org/wiki/F%C4%B1rsat_maliyeti'),
    m('demo-mat-5', 'demo-muhasebe', 'Vikipedi: Muhasebe', 'https://tr.wikipedia.org/wiki/Muhasebe'),
    m('demo-mat-6', 'demo-muhasebe', 'Vikipedi: Bilanço', 'https://tr.wikipedia.org/wiki/Bilan%C3%A7o'),
  ];
}
