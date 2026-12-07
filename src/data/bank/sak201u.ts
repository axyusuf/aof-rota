import type { Question } from '@/types/models';

export interface BankFlashcardTemplate {
  id: string;
  courseId: string;
  unitId: string;
  front: string;
  back: string;
}

export interface BankCaseScenario {
  id: string;
  courseId: string;
  unitId: string;
  title: string;
  scenario: string;
  question: string;
  options: {
    text: string;
    scorePct: number;
    summary: string;
    strengths: string;
    risks: string;
    recommendation: string;
  }[];
}

const COURSE_ID = 'aof-sak201u';

export const SAK201U_QUESTIONS: Question[] = [
  // Ünite 1: Sağlık ve Sağlık Hizmetlerinin Özellikleri
  {
    id: 'sak201u-q1',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u1`,
    question: 'Aşağıdakilerden hangisi sağlık hizmetlerinin temel ekonomik ve yapısal özelliklerinden biri değildir?',
    options: [
      'Talebin belirsiz ve ertelenemez olması',
      'Sağlık hizmetlerinin ikamesinin kolay ve standart olması',
      'Hekim ile hasta arasında bilgi asimetrisinin bulunması',
      'Üretilen hizmetin stoklanamaması ve eşzamanlı tüketilmesi',
      'Dışsallık etkisinin yüksek olması',
    ],
    correctAnswer: 1,
    explanation:
      'Sağlık hizmetlerinde her hastanın klinik durumu farklıdır; bu nedenle hizmetler standartlaştırılamaz ve başka mal/hizmetlerle kolayca ikame edilemez. Talep belirsizliği, bilgi asimetrisi, stoklanamama ve yüksek dışsallık ise temel özelliklerdendir.',
    difficulty: 'medium',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q2',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u1`,
    question:
      'Bir bölgede yürütülen aşılama kampanyası sonucunda yalnızca aşılanan bireyler değil, toplumun geri kalanı da bulaşıcı hastalık riskinden korunmaktadır. Bu durum sağlık hizmetlerinin hangi özelliğini doğrudan örneklendirir?',
    options: [
      'Arzın kendi talebini yaratması',
      'Pozitif dışsallık',
      'Ölçek ekonomisi',
      'Ahlaki tehlike (Moral hazard)',
      'Ters seçim',
    ],
    correctAnswer: 1,
    explanation:
      'Bir bireyin tükettiği koruyucu sağlık hizmetinin (örneğin aşılama) bedelini ödemeyen üçüncü kişilere de fayda sağlaması pozitif dışsallık olarak tanımlanır.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q3',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u1`,
    question:
      'Vaka: Bir ilçe sağlık müdürlüğü, artan diyabet vakalarına karşı yalnızca hastane yatak sayısını artırmak yerine aile sağlığı merkezlerinde beslenme danışmanlığı ve erken tarama programları başlatmıştır. Bu yaklaşım öncelikle hangi sağlık hizmeti basamağına ağırlık verildiğini gösterir?',
    options: [
      'Üçüncül koruma ve rehabilitasyon',
      'İkincil tedavi edici hizmetler',
      'Birincil koruyucu ve temel sağlık hizmetleri',
      'Palyatif bakım hizmetleri',
      'Yoğun bakım ve ileri teknoloji hizmetleri',
    ],
    correctAnswer: 2,
    explanation:
      'Hastalık ortaya çıkmadan risk faktörlerini azaltmaya ve erken tanıya yönelik tarama/danışmanlık faaliyetleri birinci basamak koruyucu sağlık hizmetleri kapsamındadır.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 2: Yönetim ve Sağlık Kurumlarında Yönetim
  {
    id: 'sak201u-q4',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u2`,
    question: 'Klasik yönetim düşüncesinin öncülerinden Henri Fayol’un tanımladığı yönetim süreçleri (fonksiyonları) arasında aşağıdakilerden hangisi yer almaz?',
    options: [
      'Planlama',
      'Örgütleme',
      'Yöneltme (Emir-komuta)',
      'Koordinasyon',
      'Özelleştirme',
    ],
    correctAnswer: 4,
    explanation:
      'Fayol yönetimi planlama, örgütleme, yöneltme (emir-komuta), koordinasyon ve kontrol (denetim) olmak üzere beş temel fonksiyona ayırır. Özelleştirme bir yönetim fonksiyonu değildir.',
    difficulty: 'easy',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q5',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u2`,
    question:
      'Hastanelerde başhekimlik ile hastane müdürlüğü arasında yetki ve sorumluluk alanlarının kesişmesi nedeniyle ortaya çıkan otorite sorunu, hastane örgüt yapısının hangi temel özelliğinden kaynaklanır?',
    options: [
      'Tam mekanik bürokrasi yapısı',
      'İkili otorite (Dual authority) yapısı',
      'Tek merkezli dikey hiyerarşi',
      'Matriks olmayan proje örgütü',
      'Sıfır uzmanlaşma ilkesi',
    ],
    correctAnswer: 1,
    explanation:
      'Hastanelerde hem tıbbi otorite (hekimler/başhekimlik) hem de idari otorite (hastane yönetimi) aynı anda karar süreçlerinde etkili olduğundan "ikili otorite" yapısı görülür ve bu durum çatışma riski doğurabilir.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q6',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u2`,
    question:
      'Vaka: Yeni atanan bir hastane başhekimi, acil servis bekleme sürelerini düşürmek için hemşirelik hizmetleri, laboratuvar ve görüntüleme birimlerinin yöneticileriyle ortak haftalık hedefler belirlemiş ve süreç akışını birlikte yeniden tasarlamıştır. Başhekimin uyguladığı temel yönetim fonksiyonu hangisidir?',
    options: [
      'Yalnızca mali denetim',
      'Koordinasyon ve planlama',
      'Dikey merkezileştirme',
      'Kadro daraltma',
      'Dış kaynak kullanımı',
    ],
    correctAnswer: 1,
    explanation:
      'Farklı birimlerin ortak bir amaç doğrultusunda uyumlu çalışmasını sağlamak koordinasyon; hedefler belirleyip iş akışı oluşturmak ise planlama fonksiyonunun gereğidir.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 3: Sağlık Kurumlarında Kalite Yönetimi
  {
    id: 'sak201u-q7',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u3`,
    question: 'Sağlık hizmetlerinde kalite değerlendirmesini "Yapı, Süreç ve Sonuç" boyutlarıyla modelleyen kuramcı aşağıdakilerden hangisidir?',
    options: [
      'Avedis Donabedian',
      'W. Edwards Deming',
      'Joseph Juran',
      'Philip Crosby',
      'Kaoru Ishikawa',
    ],
    correctAnswer: 0,
    explanation:
      'Avedis Donabedian sağlık hizmetlerinde kaliteyi yapı (fiziki altyapı, personel, ekipman), süreç (tanı ve tedavi uygulamaları) ve sonuç (hasta sağlığı ve memnuniyeti) üçlüsüyle açıklamıştır.',
    difficulty: 'easy',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q8',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u3`,
    question:
      'Bir hastanede enfeksiyon oranlarının yükselmesi üzerine tüm birim temsilcileri toplanarak sorunun muhtemel kaynaklarını "İnsan, Makine, Malzeme, Yöntem ve Çevre" başlıkları altında görselleştirmiştir. Kullanılan kalite iyileştirme aracı hangisidir?',
    options: [
      'Pareto Diyagramı',
      'Balık Kılçığı (Ishikawa / Neden-Sonuç) Diyagramı',
      'Kontrol Çizelgesi',
      'Serpilme Diyagramı',
      'Histogram',
    ],
    correctAnswer: 1,
    explanation:
      'Bir problemin kök nedenlerini sistematik alt kategorilere (İnsan, Makine, Malzeme, Yöntem, Çevre) ayırarak gösteren araç Balık Kılçığı (Ishikawa) diyagramıdır.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q9',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u3`,
    question:
      'Vaka: Cerrahi serviste ilaç uygulama hatalarını azaltmak isteyen kalite ekibi, barkodlu bileklik sistemini pilot olarak bir serviste denemiş, hata oranındaki düşüşü ölçtükten sonra tüm hastaneye yaygınlaştırmıştır. Bu uygulama hangi döngünün aşamalarını yansıtır?',
    options: [
      'SWOT Analizi',
      'PUKÖ (Planla-Uygula-Kontrol Et-Önlem Al) Döngüsü',
      'BCG Matrisi',
      'Kano Modeli',
      'Altı Sigma DMAIC dışındaki tek seferlik denetim',
    ],
    correctAnswer: 1,
    explanation:
      'Pilot planlama (P), uygulama (U), sonuçları ölçüp kontrol etme (K) ve standartlaştırıp yaygınlaştırma (Ö) adımları Deming’in PUKÖ sürekli iyileştirme döngüsüdür.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 4: Sağlık Kurumlarında Pazarlama ve Yönetimi
  {
    id: 'sak201u-q10',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u4`,
    question: 'Hizmet pazarlamasında klasik 4P karmasına (Ürün, Fiyat, Tutundurma, Dağıtım) sağlık kurumları için eklenen 3P unsuru aşağıdakilerden hangisidir?',
    options: [
      'İnsan (People), Fiziksel Kanıtlar (Physical Evidence), Süreç (Process)',
      'Politika, Planlama, Performans',
      'Prestij, Patent, Protokol',
      'Personel, Prim, Pazar payı',
      'Prosedür, Paketleme, Paydaş',
    ],
    correctAnswer: 0,
    explanation:
      'Sağlık hizmetleri soyut ve eşzamanlı üretilen bir hizmet olduğundan 4P’ye İnsan (sağlık çalışanları), Fiziksel Kanıtlar (hastane ortamı, cihazlar) ve Süreç (randevu ve tedavi akışı) eklenerek 7P oluşturulur.',
    difficulty: 'medium',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q11',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u4`,
    question:
      'Sağlık kurumlarında etik ve yasal kısıtlamalar nedeniyle doğrudan ticari reklam yapılamaması, pazarlama iletişiminde hangi aracın önemini diğer sektörlere kıyasla daha fazla artırmaktadır?',
    options: [
      'Agresif fiyat indirimi kampanyaları',
      'Halkla ilişkiler, kurumsal itibar ve ağızdan ağıza iletişim',
      'Kişisel satış elemanlarıyla kapıdan satış',
      'Yanıltıcı promosyon kuponları',
      'Stok eritme indirimleri',
    ],
    correctAnswer: 1,
    explanation:
      'Sağlık mevzuatı ticari reklamı sınırlandırdığı için sağlık kurumları toplum bilgilendirme, sosyal sorumluluk, halkla ilişkiler ve hasta memnuniyetine dayalı ağızdan ağıza iletişimle güven inşa eder.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q12',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u4`,
    question:
      'Vaka: Özel bir tıp merkezi, hastaların randevu alma sürecini kolaylaştırmak için mobil uygulama geliştirmiş ve bekleme salonlarını ferah, yönlendirme tabelaları net bir şekilde yeniden düzenlemiştir. Bu iyileştirmeler hizmet pazarlaması karmasının hangi iki unsuruna odaklanmaktadır?',
    options: [
      'Fiyat ve Tutundurma',
      'Süreç ve Fiziksel Kanıtlar',
      'Ürün ve Yasal Düzenleme',
      'Stok ve Tedarik',
      'Bütçe ve Finansman',
    ],
    correctAnswer: 1,
    explanation:
      'Mobil randevu akışının sadeleştirilmesi "Süreç (Process)", bekleme salonunun ferahlığı ve yönlendirme tabelaları ise hastanın kaliteyi somutlaştırdığı "Fiziksel Kanıtlar (Physical Evidence)" unsurudur.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 5: Sağlık Kurumlarında İnsan Kaynakları Yönetimi
  {
    id: 'sak201u-q13',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u5`,
    question: 'Bir sağlık kurumunda belirli bir pozisyonun gerektirdiği bilgi, beceri, deneyim ve eğitim düzeyini ortaya koyan belge aşağıdakilerden hangisidir?',
    options: [
      'İş tanımı',
      'İş gerekleri (Personel nitelik belgesi)',
      'Ücret skalası',
      'Vardiya çizelgesi',
      'Performans karnesi',
    ],
    correctAnswer: 1,
    explanation:
      'İş tanımı işin görev ve sorumluluklarını açıklarken; "iş gerekleri" o işi yapacak kişide bulunması gereken eğitim, beceri ve deneyim özelliklerini belirtir.',
    difficulty: 'easy',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q14',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u5`,
    question:
      'Yoğun bakım hemşirelerinde sık görülen duygusal tükenme, duyarsızlaşma ve kişisel başarı hissinde azalma belirtileriyle karakterize örgütsel sorun aşağıdakilerden hangisidir?',
    options: [
      'Rol belirsizliği',
      'Tükenmişlik sendromu (Burnout)',
      'İş zenginleştirme',
      'Kariyer platosu',
      'Halo etkisi',
    ],
    correctAnswer: 1,
    explanation:
      'Maslach tarafından tanımlanan tükenmişlik sendromu; duygusal tükenme, duyarsızlaşma ve kişisel başarı hissinin azalması boyutlarından oluşur ve yüksek stresli sağlık birimlerinde sık görülür.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q15',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u5`,
    question:
      'Vaka: Acil serviste nöbet devir teslimlerinde yaşanan bilgi kayıplarını ve personel devir hızını azaltmak isteyen İK yöneticisi, yeni hemşireler için 4 haftalık kıdemli hemşire eşliğinde oryantasyon programı başlatmıştır. Bu uygulama hangi İK fonksiyonunun parçasıdır?',
    options: [
      'İşten çıkarma yönetimi',
      'Eğitim, geliştirme ve işe alıştırma (oryantasyon)',
      'Ücret kesintisi politikası',
      'Dış kaynak temini',
      'Disiplin soruşturması',
    ],
    correctAnswer: 1,
    explanation:
      'Yeni personelin kuruma, ekip kültürüne ve klinik işleyişe hızla uyum sağlaması için yapılan rehberlik süreci oryantasyon (işe alıştırma) ve eğitim fonksiyonudur.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 6: Sağlık Finansmanı ve Harcamaları
  {
    id: 'sak201u-q16',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u6`,
    question: 'Sağlık finansmanında bireylerin hastalık riskine karşı düzenli prim ödeyerek bir risk havuzu oluşturduğu sistem aşağıdakilerden hangisidir?',
    options: [
      'Cepten doğrudan ödeme',
      'Sosyal veya özel sağlık sigortası modeli',
      'Yalnızca bağış ve yardımlar',
      'Tıbbi malzeme takası',
      'Hizmet başına gecikmeli ceza',
    ],
    correctAnswer: 1,
    explanation:
      'Sigorta modellerinde bireyler veya işverenler önceden prim öder; hastalık durumunda maliyet bu havuzdan karşılanarak finansal risk paylaşılır.',
    difficulty: 'easy',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q17',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u6`,
    question:
      'Sağlık sigortası kapsamına giren bir bireyin, maliyetin tamamını kendisi ödemediği için gereksiz yere daha sık doktora başvurması veya daha pahalı tetkikler talep etmesi iktisatta hangi kavramla açıklanır?',
    options: [
      'Ters seçim (Adverse selection)',
      'Ahlaki tehlike (Moral hazard)',
      'Ölçek ekonomisi',
      'Fırsat maliyeti',
      'Sabit maliyet avantajı',
    ],
    correctAnswer: 1,
    explanation:
      'Sigortalı olmanın verdiği güvence nedeniyle bireyin riskten kaçınma davranışını azaltması veya sağlık hizmetini aşırı tüketmesi "ahlaki tehlike (moral hazard)" olarak adlandırılır.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q18',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u6`,
    question:
      'Vaka: Bir ülke sağlık bakanlığı, hastanelerde gereksiz yatış sürelerini kısaltmak için hizmet başına ödeme yerine tanı ilişkili gruplar (TİG / DRG) üzerinden vaka başı sabit geri ödeme sistemine geçmiştir. Bu ödeme modelinin temel amacı nedir?',
    options: [
      'Hastanelerin yatış süresini sınırsız uzatmasını teşvik etmek',
      'Maliyet kontrolü sağlamak ve kaynak kullanımında verimliliği artırmak',
      'Poliklinik sayısını sıfıra indirmek',
      'Tüm ilaçları hastanın cebinden ödetmek',
      'Kayıt tutma zorunluluğunu kaldırmak',
    ],
    correctAnswer: 1,
    explanation:
      'Tanı İlişkili Gruplar (DRG/TİG) benzer klinik vaka için standart bir geri ödeme tutarı belirler; böylece hastane gereksiz test ve uzun yatışlardan kaçınarak maliyet etkin çalışmaya teşvik edilir.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 7: Sağlık Kuruluşlarında Tedarik Zinciri ve Stok Yönetimi
  {
    id: 'sak201u-q19',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u7`,
    question: 'Hastane stok yönetiminde yıllık toplam kullanım değeri içindeki payına göre malzemeleri yüksek, orta ve düşük değerli olarak sınıflandıran yöntem hangisidir?',
    options: [
      'ABC Analizi',
      'SWOT Analizi',
      'PERT Tekniği',
      'Delphi Yöntemi',
      'Benchmarking',
    ],
    correctAnswer: 0,
    explanation:
      'ABC Analizi, Pareto ilkesine dayanarak stok kalemlerini yıllık tüketim değerine göre A (yüksek değer/az kalem), B (orta) ve C (düşük değer/çok kalem) sınıflarına ayırır.',
    difficulty: 'easy',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q20',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u7`,
    question:
      'Maddi değeri çok düşük olmasına rağmen yokluğunda ameliyathane veya acil servis hizmetlerini tamamen durdurabilecek kritik malzemelerin (örneğin belirli bir sütür veya oksijen maskesi) önceliklendirilmesinde hangi analiz ABC analizini tamamlar?',
    options: [
      'VED Analizi (Vital - Essential - Desirable)',
      'ROI Analizi',
      'PESTEL Analizi',
      'Başabaş Noktası Analizi',
      'Kıyaslama Analizi',
    ],
    correctAnswer: 0,
    explanation:
      'ABC analizi maliyete odaklanırken, VED analizi malzemeyi klinik hayatiyetine göre Hayati (Vital), Gerekli (Essential) ve İstenebilir (Desirable) olarak sınıflandırır.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q21',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u7`,
    question:
      'Vaka: Hastane eczanesi, son kullanma tarihi yaklaşan ilaçların israfını önlemek için raflardan çıkış sırasını "son kullanma tarihi en yakın olan ilk çıkar" kuralına göre düzenlemiştir. Uygulanan stok çıkış yöntemi hangisidir?',
    options: [
      'LIFO (Son Giren İlk Çıkar)',
      'FEFO (İlk Biten İlk Çıkar)',
      'Tam Zamanında Üretim (JIT) iptali',
      'Sıfır Güvenlik Stoğu',
      'Rastgele Dağıtım',
    ],
    correctAnswer: 1,
    explanation:
      'İlaç ve tıbbi sarf malzemelerinde son kullanma tarihi kritik olduğundan FEFO (First Expired, First Out — Son Kullanma Tarihi İlk Dolacak Olan İlk Çıkar) yöntemi israfı ve hasta güvenliği riskini önler.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },

  // Ünite 8: Sağlık Kurumlarında İletişim ve Yönetimi
  {
    id: 'sak201u-q22',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u8`,
    question: 'Sağlık kurumlarında hasta ile sağlık çalışanı arasındaki iletişimde mesajın doğru anlaşıldığını teyit eden temel iletişim öğesi hangisidir?',
    options: [
      'Gürültü',
      'Geri bildirim (Feedback)',
      'Tek yönlü emir',
      'Kodlama hatası',
      'Fiziksel bariyer',
    ],
    correctAnswer: 1,
    explanation:
      'Alıcının mesajı nasıl algıladığını göndericiye iletmesi "geri bildirim"dir. Sağlıkta hastanın tedavi talimatını kendi sözleriyle tekrar etmesi etkili geri bildirime örnektir.',
    difficulty: 'easy',
    category: 'past_like',
    isDemo: false,
  },
  {
    id: 'sak201u-q23',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u8`,
    question:
      'Hasta hakları ve kriz iletişimi açısından, hastanede yaşanan olumsuz bir tıbbi olay sonrasında yönetimin hızlı, şeffaf, empatik ve sorumluluk alan bir bilgilendirme yapması hangi iletişim stratejisine uygundur?',
    options: [
      'Bilgi saklama ve sessiz kalma stratejisi',
      'Proaktif ve şeffaf kriz iletişimi',
      'Suçu alt birime yönlendirme',
      'Yalnızca iç yazışma ile kapatma',
      'Sosyal medyayı tamamen engelleme',
    ],
    correctAnswer: 1,
    explanation:
      'Sağlık krizlerinde şeffaflık, empati ve doğru bilginin hızla paylaşılması hem hasta güvenini korur hem de spekülasyonları önler.',
    difficulty: 'hard',
    category: 'challenging',
    isDemo: false,
  },
  {
    id: 'sak201u-q24',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u8`,
    question:
      'Vaka: Poliklinikte hekim, yaşlı bir hastaya ilaç kullanımını karmaşık tıbbi terimlerle hızlıca anlatmış, hasta ise çekindiği için soru sormadan odadan çıkmıştır. Bu durumda ortaya çıkan başlıca iletişim engeli hangisidir?',
    options: [
      'Aşırı geri bildirim',
      'Jargon kullanımı ve statü/çekinme engeli',
      'Mükemmel empati',
      'Açık ve yalın dil kullanımı',
      'Sözsüz iletişimin tamamen yokluğu',
    ],
    correctAnswer: 1,
    explanation:
      'Hastanın anlayamayacağı teknik tıp dili (jargon) kullanmak ve hastanın soru sormaktan çekinmesi semantik ve psikolojik iletişim engeli oluşturur.',
    difficulty: 'medium',
    category: 'case',
    isDemo: false,
  },
];

export const SAK201U_FLASHCARDS: BankFlashcardTemplate[] = [
  {
    id: 'sak201u-fc1',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u1`,
    front: 'Sağlık Hizmetlerinde Bilgi Asimetrisi',
    back: 'Hekim ile hasta arasında tıbbi bilgi düzeyindeki belirgin farktır. Bu durum hastanın kendi adına en doğru hizmeti seçmesini zorlaştırır ve hekime güveni zorunlu kılar.',
  },
  {
    id: 'sak201u-fc2',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u1`,
    front: 'Pozitif Dışsallık (Sağlıkta)',
    back: 'Bir bireyin aldığı koruyucu sağlık hizmetinin (örneğin aşılama) toplumun diğer bireylerini de hastalıktan korumasıdır. Bu nedenle koruyucu hizmetler kamu tarafından desteklenir.',
  },
  {
    id: 'sak201u-fc3',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u2`,
    front: 'Hastanelerde İkili Otorite Yapısı',
    back: 'Tıbbi kararları yöneten hekimlik/başhekimlik otoritesi ile idari-mali süreçleri yöneten hastane müdürlüğünün eşzamanlı varlığıdır. Etkin koordinasyon kurulmazsa rol çatışmasına yol açabilir.',
  },
  {
    id: 'sak201u-fc4',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u2`,
    front: 'Fayol’un 5 Yönetim Fonksiyonu',
    back: 'Planlama, örgütleme, yöneltme, koordinasyon ve kontrol aşamalarından oluşur. Sağlık yöneticileri sınırlı kaynaklarla kesintisiz hizmet sunmak için bu beş süreci birlikte yürütür.',
  },
  {
    id: 'sak201u-fc5',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u3`,
    front: 'Donabedian Kalite Modeli',
    back: 'Sağlık hizmet kalitesini Yapı (fiziki imkânlar ve personel), Süreç (klinik ve idari uygulamalar) ve Sonuç (iyileşme ve hasta memnuniyeti) boyutlarıyla değerlendirir.',
  },
  {
    id: 'sak201u-fc6',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u3`,
    front: 'PUKÖ Döngüsü',
    back: 'Planla, Uygula, Kontrol Et ve Önlem Al adımlarından oluşan sürekli kalite iyileştirme yöntemidir. Pilot denemelerle riski azaltarak standartlaşmayı sağlar.',
  },
  {
    id: 'sak201u-fc7',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u4`,
    front: 'Hizmet Pazarlamasında 7P Karması',
    back: 'Klasik 4P’ye (Ürün, Fiyat, Tutundurma, Dağıtım) ek olarak İnsan, Fiziksel Kanıtlar ve Süreç unsurlarını içerir. Sağlıkta hasta deneyimi özellikle bu son üç P üzerinden şekillenir.',
  },
  {
    id: 'sak201u-fc8',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u4`,
    front: 'Sağlıkta Reklam Kısıtı ve Halkla İlişkiler',
    back: 'Yasal ve etik kurallar sağlık kurumlarının doğrudan ticari reklam yapmasını sınırlar. Bu nedenle kurumlar toplum sağlığı eğitimleri ve güven temelli halkla ilişkiler çalışmalarına odaklanır.',
  },
  {
    id: 'sak201u-fc9',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u5`,
    front: 'İş Tanımı vs. İş Gerekleri',
    back: 'İş tanımı bir pozisyonun görev ve sorumluluklarını listelerken; iş gerekleri o işi yapacak personelde aranan eğitim, deneyim ve beceri niteliklerini belirler.',
  },
  {
    id: 'sak201u-fc10',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u5`,
    front: 'Tükenmişlik Sendromu (Maslach)',
    back: 'Duygusal tükenme, duyarsızlaşma ve kişisel başarı hissinin azalması boyutlarından oluşur. Vardiya yükü ve yüksek stres nedeniyle sağlık çalışanlarında yakından izlenmelidir.',
  },
  {
    id: 'sak201u-fc11',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u6`,
    front: 'Ahlaki Tehlike (Moral Hazard)',
    back: 'Sağlık sigortası güvencesine sahip bireylerin maliyeti doğrudan ödemedikleri için sağlık hizmetini gereğinden fazla talep etmesidir. Katkı payları bu etkiyi dengelemek için kullanılır.',
  },
  {
    id: 'sak201u-fc12',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u6`,
    front: 'Tanı İlişkili Gruplar (TİG / DRG)',
    back: 'Benzer tanı ve tedavi gerektiren vakalar için hastanelere sabit bir geri ödeme tutarı belirleyen sistemdir. Gereksiz tetkik ve uzun yatışları azaltarak maliyet etkinliği artırır.',
  },
  {
    id: 'sak201u-fc13',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u7`,
    front: 'ABC ve VED Stok Analizleri',
    back: 'ABC analizi malzemeleri yıllık maliyet değerine göre, VED analizi ise klinik hayatiyetine (Vital-Essential-Desirable) göre sınıflandırır. Hastanelerde iki analiz birlikte kullanıldığında kritik stok kesintisi önlenir.',
  },
  {
    id: 'sak201u-fc14',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u7`,
    front: 'FEFO Stok Çıkış Kuralı',
    back: 'First Expired, First Out (Son Kullanma Tarihi En Yakın Olan İlk Çıkar) ilkesidir. Hastane eczanelerinde miat dolumu kaynaklı ilaç israfını ve hasta güvenliği riskini engeller.',
  },
  {
    id: 'sak201u-fc15',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u8`,
    front: 'Sağlık İletişiminde Geri Bildirim',
    back: 'Hastanın verilen tedavi ve ilaç bilgisini doğru anladığından emin olmak için bilginin teyit edilmesidir. Yanlış ilaç kullanımını ve tekrar başvuruları belirgin biçimde azaltır.',
  },
  {
    id: 'sak201u-fc16',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u8`,
    front: 'Kriz İletişiminde Şeffaflık',
    back: 'Olumsuz bir tıbbi veya kurumsal olayda hızlı, empatik ve doğru bilgi paylaşımı yapmaktır. Bilgi gizlemek yerine sorumluluk almak kurumsal güveni korur.',
  },
];

export const SAK201U_CASES: BankCaseScenario[] = [
  {
    id: 'sak201u-case-1',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u2`,
    title: 'Acil Servis Tıkanıklığı ve İkili Otorite Krizi',
    scenario:
      '400 yataklı bir eğitim hastanesinde akşam vardiyasında acil servis bekleme süreleri 3 saati aştı. Başhekimlik ek nöbetçi hekim görevlendirirken, hastane müdürlüğü bütçe kısıtı gerekçesiyle yardımcı sağlık personeli ve laboratuvar vardiya desteğini onaylamadı. Hasta yakınları danışma önünde yoğunluk oluşturmaya başladı.',
    question: 'Hastane üst yöneticisi olarak ilk 2 saat içinde hangi yönetim kararını alırsın?',
    options: [
      {
        text: 'Tıbbi ve idari birimleri tek masa etrafında toplayıp geçici triyaj + laboratuvar hızlı akış protokolünü devreye almak',
        scorePct: 92,
        summary: 'İkili otorite çatışmasını koordinasyonla aşan, hasta güvenliğini ve kaynak dengesini gözeten en güçlü karar.',
        strengths: 'Hem klinik aciliyeti hem de idari kaynak sınırını eşzamanlı yöneterek darboğazı hızlıca çözer.',
        risks: 'Geçici görevlendirmeler net yazılmazsa ertesi gün aynı tıkanıklık tekrar edebilir.',
        recommendation: 'Kriz sonrası bekleme sürelerini PUKÖ döngüsüyle izleyip kalıcı vardiya planı oluştur.',
      },
      {
        text: 'Bütçe disiplinini korumak için yalnızca mevcut personelle devam edip yeni vaka kabulünü yavaşlatmak',
        scorePct: 45,
        summary: 'Kısa vadede maliyeti korusa da acil sağlık hizmetinin ertelenemezliği ve hasta güvenliği açısından yüksek risk taşır.',
        strengths: 'Bütçe kalemlerini aşmama hassasiyeti gösterir.',
        risks: 'Klinik komplikasyonlar, hasta şikayetleri ve kurumsal itibar kaybı hızla büyür.',
        recommendation: 'Sağlık kurumlarında acil tıbbi gereksinim her zaman mali prosedürlerin önünde koordine edilmelidir.',
      },
      {
        text: 'Tüm birimlere yazılı uyarı gönderip sorumluluğu acil servis sorumlu hekimine devretmek',
        scorePct: 58,
        summary: 'Yetki devri yapılmadan sorumluluk yüklemek ikili otorite sorununu derinleştirir.',
        strengths: 'Kayıtlı iletişim başlatır.',
        risks: 'İdari destek olmadan tek bir hekimin laboratuvar ve personel akışını çözmesi mümkün değildir.',
        recommendation: 'Yetki ve sorumluluk denkliğini gözeterek birimler arası koordinasyon kur.',
      },
    ],
  },
  {
    id: 'sak201u-case-2',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u3`,
    title: 'Cerrahi Serviste İlaç Hatası Artışı',
    scenario:
      'Son çeyrek kalite raporunda cerrahi servislerde benzer ambalajlı iki antibiyotiğin karıştırılmasına bağlı 4 ramak kala olay bildirildi. Hemşireler yoğun iş yükünden, eczane ise tedarikçi değişiminden yakınıyor.',
    question: 'Kalite direktörü olarak kalıcı önlem için hangi adımı önceliklendirirsin?',
    options: [
      {
        text: 'Balık kılçığı analizi yapıp yüksek riskli ilaçlara renkli uyarı etiketi ve barkod doğrulama pilotu (PUKÖ) başlatmak',
        scorePct: 95,
        summary: 'Bireyi suçlamak yerine sistemsel kök nedene odaklanan modern hasta güvenliği yaklaşımı.',
        strengths: 'Hata kaynağını süreç ve fiziksel kanıtlar düzeyinde kalıcı olarak ortadan kaldırır.',
        risks: 'Pilot uygulama sırasında ek doğrulama adımı ilk günlerde 1-2 dakika zaman alabilir.',
        recommendation: 'Pilot sonuçlarını 30 gün sonra ölçüp tüm servislere yaygınlaştır.',
      },
      {
        text: 'Hata bildiriminde bulunan hemşirelere disiplin uyarısı vererek dikkatlerini artırmak',
        scorePct: 35,
        summary: 'Cezalandırıcı yaklaşım ramak kala bildirim kültürünü yok eder ve gizli hataları artırır.',
        strengths: 'Kısa süreli bir tedirginlik yaratabilir.',
        risks: 'Çalışanlar bir sonraki hatayı bildirmekten çekinir, hasta güvenliği tehlikeye girer.',
        recommendation: 'Kalite yönetiminde "suçlayıcı değil öğrenen örgüt" kültürü esastır.',
      },
      {
        text: 'Tüm hemşirelere yıllık zorunlu sunum gönderip konuyu kapatmak',
        scorePct: 60,
        summary: 'Farkındalık sağlar ancak ambalaj benzerliği gibi sistemsel riski tek başına çözmez.',
        strengths: 'Düşük maliyetli bir bilgilendirmedir.',
        risks: 'Yoğun nöbet temposunda benzer ambalajlar yeniden karışabilir.',
        recommendation: 'Eğitimi mutlaka fiziksel ayrıştırma ve barkod kontrolüyle destekle.',
      },
    ],
  },
  {
    id: 'sak201u-case-3',
    courseId: COURSE_ID,
    unitId: `${COURSE_ID}-u7`,
    title: 'Ameliyathanede Kritik Sarf Malzeme Kesintisi',
    scenario:
      'Satın alma birimi maliyeti düşürmek için C sınıfı ucuz bir cerrahi sütür tedarikçisini değiştirdi; ancak yeni tedarikçi teslimatı 10 gün geciktirdi ve ameliyathane deposunda yalnızca 2 günlük stok kaldı.',
    question: 'Tedarik zinciri yöneticisi olarak bu krizi nasıl yönetirsin?',
    options: [
      {
        text: 'VED analizine göre Vital (hayati) olan bu kalem için acil alternatif tedarik ve güvenlik stoğu seviyesi tanımlamak',
        scorePct: 94,
        summary: 'ABC (maliyet) ile VED (hayatiyet) analizini birleştirerek klinik kesintiyi önleyen en doğru strateji.',
        strengths: 'Ameliyat iptallerini önler ve kritik kalemler için kalıcı güvenlik stoğu kuralı getirir.',
        risks: 'Acil alım birim maliyeti kısa süreli biraz yüksek olabilir.',
        recommendation: 'Tüm C sınıfı ama Vital malzemeleri çift tedarikçiyle güvenceye al.',
      },
      {
        text: 'Planlı ameliyatların yarısını iptal edip tedarikçinin teslimatını beklemek',
        scorePct: 48,
        summary: 'Hasta mağduriyeti ve hastane gelir/itibar kaybı yaratır.',
        strengths: 'Ek acil alım maliyeti çıkarmaz.',
        risks: 'Hasta bekleme listeleri uzar ve klinik risk artar.',
        recommendation: 'Klinik hizmeti durdurmak yerine hızlı tedarik kanallarını devreye al.',
      },
      {
        text: 'Stok tamamen bitene kadar normal programa devam etmek',
        scorePct: 30,
        summary: 'Ameliyat ortasında malzeme bitmesi kabul edilemez bir hasta güvenliği ihlalidir.',
        strengths: 'Kısa vadede iş yükü çıkarmaz.',
        risks: 'Acil müdahaleler riske girer.',
        recommendation: 'Kritik eşik (re-order point) alarmı kur.',
      },
    ],
  },
];
