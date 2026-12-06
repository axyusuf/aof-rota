/**
 * DEMO QUESTIONS. Written for this app as practice. They are not official exam
 * questions and are flagged `isDemo`. Each entry lists the correct option first; the
 * builder places it at a deterministic, varied position among the five options.
 */
import type { Difficulty, Question } from '@/types/models';

import { demoUnitId } from './courses';

interface QSeed {
  q: string;
  correct: string;
  wrong: [string, string, string, string];
  exp: string;
  d: Difficulty;
}

const bank: Record<string, QSeed[][]> = {
  'demo-tbt': [
    [
      {
        q: 'Bilgisayarda komutları yürüten ve işlemleri yapan temel birim hangisidir?',
        correct: 'İşlemci (CPU)',
        wrong: ['RAM', 'Sabit disk', 'Güç kaynağı', 'Monitör'],
        exp: 'CPU (Merkezi İşlem Birimi) programların komutlarını yürütür; RAM yalnızca çalışan verileri geçici olarak tutar.',
        d: 'easy',
      },
      {
        q: 'Elektrik kesildiğinde içeriği silinen bellek türü hangisidir?',
        correct: 'RAM',
        wrong: ['SSD', 'Sabit disk (HDD)', 'USB bellek', 'DVD'],
        exp: 'RAM geçici (uçucu) bellektir. SSD, HDD ve USB bellek verileri kalıcı olarak saklar.',
        d: 'easy',
      },
      {
        q: '1 bayt kaç bitten oluşur?',
        correct: '8',
        wrong: ['4', '16', '32', '1024'],
        exp: 'Bir bayt 8 bitten oluşur. 1024 sayısı kilobayt ile bayt arasındaki ikili dönüşümde kullanılır.',
        d: 'easy',
      },
      {
        q: 'Aşağıdakilerden hangisi bir çıkış birimidir?',
        correct: 'Yazıcı',
        wrong: ['Klavye', 'Fare', 'Tarayıcı', 'Mikrofon'],
        exp: 'Yazıcı işlenen bilgiyi kullanıcıya iletir. Klavye, fare, tarayıcı ve mikrofon giriş birimleridir.',
        d: 'medium',
      },
      {
        q: 'Bilgisayarın fiziksel parçalarının genel adı nedir?',
        correct: 'Donanım',
        wrong: ['Yazılım', 'İşletim sistemi', 'Uygulama', 'Sürücü'],
        exp: 'Dokunulabilen fiziksel parçaların tümüne donanım denir; programlar ise yazılımdır.',
        d: 'easy',
      },
    ],
    [
      {
        q: 'Aşağıdakilerden hangisi bir işletim sistemidir?',
        correct: 'Linux',
        wrong: ['Microsoft Word', 'Google Chrome', 'Photoshop', 'Excel'],
        exp: 'Linux bir işletim sistemidir. Diğerleri işletim sistemi üzerinde çalışan uygulamalardır.',
        d: 'easy',
      },
      {
        q: 'İşletim sisteminin temel görevlerinden biri hangisidir?',
        correct: 'Donanım kaynaklarını yönetmek',
        wrong: ['Kelime işlem yapmak', 'Web sitesi tasarlamak', 'Fotoğraf düzenlemek', 'E-posta yazmak'],
        exp: 'İşletim sistemi bellek, işlemci zamanı ve çevre birimleri gibi kaynakları yönetir. Diğerleri uygulama işleridir.',
        d: 'easy',
      },
      {
        q: 'Bir dosya adındaki ".pdf" ifadesi neyi gösterir?',
        correct: 'Dosyanın uzantısını, yani türünü',
        wrong: ['Dosyanın boyutunu', 'Oluşturulma tarihini', 'Bulunduğu klasörü', 'Dosyanın sahibini'],
        exp: 'Uzantı, dosyanın türünü ve hangi programla açılacağını belirtir.',
        d: 'easy',
      },
      {
        q: 'Aşağıdakilerden hangisi bir mobil işletim sistemidir?',
        correct: 'Android',
        wrong: ['PowerPoint', 'Firefox', 'Paint', 'Outlook'],
        exp: 'Android ve iOS mobil işletim sistemleridir; diğerleri uygulamadır.',
        d: 'easy',
      },
      {
        q: 'Sürücü (driver) yazılımının görevi nedir?',
        correct: 'İşletim sisteminin bir donanımla iletişim kurmasını sağlamak',
        wrong: ['Virüs taramak', 'Dosyaları sıkıştırmak', 'İnternete bağlanmak', 'Yedek almak'],
        exp: 'Sürücü, işletim sistemi ile belirli bir donanım (yazıcı, ekran kartı vb.) arasında tercümanlık yapar.',
        d: 'medium',
      },
    ],
    [
      {
        q: 'Alan adlarını (ör. ornek.com) IP adreslerine çeviren sistem hangisidir?',
        correct: 'DNS',
        wrong: ['HTML', 'USB', 'PDF', 'RAM'],
        exp: 'DNS (Alan Adı Sistemi), insanların hatırladığı adları bilgisayarların kullandığı IP adreslerine çevirir.',
        d: 'medium',
      },
      {
        q: 'Bir okul binasındaki bilgisayarları birbirine bağlayan ağ genellikle hangi türdendir?',
        correct: 'LAN',
        wrong: ['WAN', 'Uydu ağı', 'Hücresel ağ', 'İnternet omurgası'],
        exp: 'LAN (Yerel Alan Ağı), bina veya kampüs gibi sınırlı bir alanı kapsar.',
        d: 'easy',
      },
      {
        q: 'Bir web adresinin "https" ile başlaması neyi gösterir?',
        correct: 'Bağlantının şifreli olduğunu',
        wrong: ['Sitenin ücretli olduğunu', 'Sitenin devlete ait olduğunu', 'Sayfanın hızlı açılacağını', 'Sitede reklam olmadığını'],
        exp: 'HTTPS, tarayıcı ile sunucu arasındaki verinin şifrelenerek aktarıldığını gösterir.',
        d: 'easy',
      },
      {
        q: 'Ağdaki her cihaza atanan ve onu tanımlayan sayısal adres hangisidir?',
        correct: 'IP adresi',
        wrong: ['E-posta adresi', 'Dosya yolu', 'Kısa bağlantı', 'Port kablosu'],
        exp: 'IP adresi, cihazın ağ üzerindeki kimliğidir; veriler bu adrese göre yönlendirilir.',
        d: 'easy',
      },
      {
        q: 'Web sayfalarının yapısını tanımlamak için kullanılan işaretleme dili hangisidir?',
        correct: 'HTML',
        wrong: ['SQL', 'DNS', 'FTP', 'TCP'],
        exp: 'HTML sayfanın iskeletini oluşturur. SQL veritabanı dili; DNS, FTP ve TCP ise ağ sistemleri ve protokolleridir.',
        d: 'medium',
      },
    ],
    [
      {
        q: 'Bilgi güvenliğinin üç temel ilkesi hangi seçenekte doğru verilmiştir?',
        correct: 'Gizlilik, bütünlük, erişilebilirlik',
        wrong: ['Hız, maliyet, kalite', 'Donanım, yazılım, ağ', 'Şifre, kullanıcı, sunucu', 'Yedek, arşiv, silme'],
        exp: 'Bilginin yalnızca yetkili kişilerce görülmesi (gizlilik), değiştirilmemesi (bütünlük) ve gerektiğinde ulaşılabilmesi (erişilebilirlik) temel ilkelerdir.',
        d: 'medium',
      },
      {
        q: 'Sahte e-posta veya web sitesiyle kullanıcının parolasını ele geçirmeye çalışan saldırı hangisidir?',
        correct: 'Oltalama (phishing)',
        wrong: ['Yedekleme', 'Sıkıştırma', 'Güncelleme', 'Biçimlendirme'],
        exp: 'Oltalamada saldırgan güvenilir bir kurum gibi davranarak kullanıcıyı bilgilerini girmeye yönlendirir.',
        d: 'easy',
      },
      {
        q: 'Aşağıdakilerden hangisi en güçlü parola örneğidir?',
        correct: 'Mavi!Kalem_74#Deniz',
        wrong: ['123456', 'adsoyad1990', 'qwerty', 'parola'],
        exp: 'Uzun, büyük-küçük harf, rakam ve sembol içeren, kişisel bilgiye dayanmayan parolalar daha güçlüdür.',
        d: 'easy',
      },
      {
        q: 'İki adımlı doğrulama ne sağlar?',
        correct: 'Parolaya ek olarak ikinci bir kimlik kanıtı ister',
        wrong: ['İnternet hızını artırır', 'Dosyaları sıkıştırır', 'Ekran parlaklığını ayarlar', 'Virüsleri siler'],
        exp: 'Parola çalınsa bile, telefona gelen kod gibi ikinci bir adım olmadan hesaba girilemez.',
        d: 'easy',
      },
      {
        q: 'Fidye yazılımı saldırısının etkisini en çok azaltan önlem hangisidir?',
        correct: 'Düzenli olarak ayrı bir ortama yedek almak',
        wrong: ['Ekran koruyucu kullanmak', 'Daha büyük monitör almak', 'Tarayıcı geçmişini silmek', 'Klavye değiştirmek'],
        exp: 'Fidye yazılımı dosyaları şifreler; ayrı ortamda tutulan güncel yedek, fidye ödemeden geri dönmeyi sağlar.',
        d: 'hard',
      },
    ],
  ],
  'demo-iktisat': [
    [
      {
        q: 'Bir seçim yapılırken vazgeçilen en iyi alternatifin değerine ne ad verilir?',
        correct: 'Fırsat maliyeti',
        wrong: ['Sabit maliyet', 'Enflasyon', 'Faiz', 'Kâr'],
        exp: 'Fırsat maliyeti, bir tercihi yaparken feda edilen en değerli seçenektir.',
        d: 'easy',
      },
      {
        q: 'İktisadın temel sorununun kaynağı nedir?',
        correct: 'Kıtlık',
        wrong: ['Bolluk', 'Vergi', 'Para', 'Ticaret'],
        exp: 'İhtiyaçlar sınırsız, kaynaklar kıt olduğu için seçim yapmak zorunlu hâle gelir.',
        d: 'easy',
      },
      {
        q: 'Aşağıdakilerden hangisi bir üretim faktörü değildir?',
        correct: 'Enflasyon',
        wrong: ['Emek', 'Sermaye', 'Doğal kaynaklar', 'Girişimcilik'],
        exp: 'Üretim faktörleri emek, sermaye, doğal kaynaklar ve girişimciliktir. Enflasyon genel fiyat düzeyindeki artıştır.',
        d: 'medium',
      },
      {
        q: 'Enflasyon ve işsizlik gibi ekonominin bütününe ilişkin konuları inceleyen dal hangisidir?',
        correct: 'Makro iktisat',
        wrong: ['Mikro iktisat', 'Muhasebe', 'İşletme yönetimi', 'Pazarlama'],
        exp: 'Makro iktisat toplam üretim, fiyatlar genel düzeyi ve istihdam gibi bütünsel değişkenleri inceler.',
        d: 'easy',
      },
      {
        q: 'Ders çalışmak için yarı zamanlı işinden 4 saat izin alan öğrencinin kaybettiği ücret neyi ifade eder?',
        correct: 'Fırsat maliyetini',
        wrong: ['Vergi yükünü', 'Enflasyonu', 'Sabit maliyeti', 'Faiz gelirini'],
        exp: 'Ders çalışmayı seçen öğrencinin vazgeçtiği en iyi alternatif o saatlerdeki ücrettir.',
        d: 'medium',
      },
    ],
    [
      {
        q: 'Talep yasasına göre, diğer koşullar sabitken bir malın fiyatı artarsa ne olur?',
        correct: 'Talep edilen miktar azalır',
        wrong: ['Talep edilen miktar artar', 'Talep edilen miktar değişmez', 'Arz azalır', 'Denge fiyatı düşer'],
        exp: 'Fiyat ile talep edilen miktar arasında ters yönlü ilişki vardır.',
        d: 'easy',
      },
      {
        q: 'Piyasa dengesi nerede oluşur?',
        correct: 'Arz ve talep eğrilerinin kesiştiği noktada',
        wrong: ['Fiyatın sıfır olduğu noktada', 'Talebin en yüksek olduğu noktada', 'Arzın en düşük olduğu noktada', 'Her zaman devletin belirlediği fiyatta'],
        exp: 'Kesişim noktasında arz edilen ve talep edilen miktar eşittir; bu denge fiyatını ve miktarını verir.',
        d: 'easy',
      },
      {
        q: 'Fiyat denge fiyatının üzerinde belirlenirse ne oluşur?',
        correct: 'Arz fazlası',
        wrong: ['Talep fazlası', 'Kendiliğinden denge', 'Kıtlık', 'Deflasyon'],
        exp: 'Yüksek fiyatta üreticiler daha çok sunar, tüketiciler daha az alır; satılamayan fazla miktar oluşur.',
        d: 'medium',
      },
      {
        q: 'Tüketicilerin gelirinin artması normal bir malın talep eğrisini nasıl etkiler?',
        correct: 'Eğri sağa kayar',
        wrong: ['Eğri sola kayar', 'Eğri değişmez', 'Eğri üzerinde aşağı doğru hareket olur', 'Arz eğrisi sola kayar'],
        exp: 'Gelir arttığında her fiyatta daha fazla talep edilir; bu talep eğrisinin sağa kaymasıdır.',
        d: 'hard',
      },
      {
        q: 'Arz yasasına göre fiyat arttığında üreticiler ne yapar?',
        correct: 'Arz edilen miktarı artırır',
        wrong: ['Arz edilen miktarı azaltır', 'Üretimi durdurur', 'Fiyatı düşürür', 'Talebi artırır'],
        exp: 'Fiyat ile arz edilen miktar arasında aynı yönlü ilişki vardır.',
        d: 'easy',
      },
    ],
    [
      {
        q: 'Fiyat %10 arttığında talep edilen miktar %20 azalıyorsa talebin fiyat esnekliği mutlak değerce kaçtır?',
        correct: '2',
        wrong: ['0,5', '1', '10', '20'],
        exp: 'Esneklik = %20 / %10 = 2. Değer 1’den büyük olduğu için talep esnektir.',
        d: 'medium',
      },
      {
        q: 'Esneklik katsayısı mutlak değerce 1’den küçükse talep nasıl tanımlanır?',
        correct: 'Esnek değil',
        wrong: ['Esnek', 'Birim esnek', 'Tam esnek', 'Sonsuz esnek'],
        exp: '|e| < 1 olduğunda miktar, fiyattan oransal olarak daha az değişir; talep esnek değildir.',
        d: 'medium',
      },
      {
        q: 'Aşağıdakilerden hangisinin talep esnekliği genellikle en düşüktür?',
        correct: 'Hayati bir ilaç',
        wrong: ['Lüks bir saat', 'Yurt dışı tatili', 'Marka parfüm', 'Spor otomobil'],
        exp: 'Zorunlu ve ikamesi az olan mallarda fiyat değişse de tüketim pek değişmez.',
        d: 'easy',
      },
      {
        q: 'Bir malın çok sayıda ikamesinin bulunması talep esnekliğini nasıl etkiler?',
        correct: 'Artırır',
        wrong: ['Azaltır', 'Sıfırlar', 'Etkilemez', 'Her zaman 1’e eşitler'],
        exp: 'Fiyat artınca tüketici kolayca başka bir mala yönelebildiği için talep daha duyarlı olur.',
        d: 'medium',
      },
      {
        q: 'Esneklik katsayısı mutlak değerce tam 1 olduğunda talep nasıl adlandırılır?',
        correct: 'Birim esnek',
        wrong: ['Tam esnek', 'Esnek değil', 'Tam esnek değil', 'Çapraz esnek'],
        exp: 'Fiyattaki yüzde değişme miktarda aynı oranda değişmeye yol açar.',
        d: 'easy',
      },
    ],
    [
      {
        q: 'Çok sayıda alıcı ve satıcının, homojen ürünün ve serbest giriş-çıkışın bulunduğu piyasa hangisidir?',
        correct: 'Tam rekabet piyasası',
        wrong: ['Monopol', 'Oligopol', 'Monopson', 'Düopol'],
        exp: 'Tam rekabetin varsayımları: çok sayıda katılımcı, homojen ürün, tam bilgi ve serbest giriş-çıkış.',
        d: 'easy',
      },
      {
        q: 'Piyasada tek bir satıcının bulunduğu yapı hangisidir?',
        correct: 'Monopol',
        wrong: ['Oligopol', 'Tam rekabet', 'Monopolcü rekabet', 'Düopol'],
        exp: 'Monopolde tek satıcı vardır ve piyasaya giriş engelleri yüksektir.',
        d: 'easy',
      },
      {
        q: 'Az sayıda büyük firmanın birbirinin kararlarını dikkate aldığı piyasa hangisidir?',
        correct: 'Oligopol',
        wrong: ['Tam rekabet', 'Monopol', 'Monopolcü rekabet', 'Monopson'],
        exp: 'Oligopolde firmalar karşılıklı bağımlıdır; birinin fiyat kararı diğerlerini etkiler.',
        d: 'medium',
      },
      {
        q: 'Tam rekabet piyasasındaki bir firma için hangisi doğrudur?',
        correct: 'Fiyatı piyasa belirler, firma fiyatı kabul eder',
        wrong: ['Fiyatı firma tek başına belirler', 'Piyasaya giriş yasaktır', 'Ürünler farklılaştırılmıştır', 'Piyasada tek alıcı vardır'],
        exp: 'Tek bir firma piyasanın çok küçük bir parçası olduğu için fiyatı etkileyemez.',
        d: 'hard',
      },
      {
        q: 'Birbirinden farklılaştırılmış ürünlerin (ör. farklı kafeler) çok sayıda firmaca satıldığı piyasa hangisidir?',
        correct: 'Monopolcü rekabet',
        wrong: ['Monopol', 'Tam rekabet', 'Oligopol', 'Monopson'],
        exp: 'Çok sayıda firma vardır ama her biri ürününü farklılaştırarak sınırlı bir fiyat gücü elde eder.',
        d: 'medium',
      },
    ],
  ],
  'demo-muhasebe': [
    [
      {
        q: 'Aşağıdakilerden hangisi muhasebenin işlevlerinden biri değildir?',
        correct: 'Ürün tasarlama',
        wrong: ['Kaydetme', 'Sınıflandırma', 'Özetleme', 'Raporlama'],
        exp: 'Muhasebenin işlevleri kaydetme, sınıflandırma, özetleme, raporlama ve yorumlamadır.',
        d: 'easy',
      },
      {
        q: 'İşletme ile sahiplerinin ayrı kişiler olarak kabul edilmesi hangi temel kavramdır?',
        correct: 'Kişilik',
        wrong: ['Süreklilik', 'Tutarlılık', 'Önemlilik', 'İhtiyatlılık'],
        exp: 'Kişilik kavramına göre ortakların kişisel işlemleri işletmenin kayıtlarına karıştırılmaz.',
        d: 'easy',
      },
      {
        q: 'İşletmenin faaliyetlerini süresiz olarak sürdüreceği varsayımı hangi kavramdır?',
        correct: 'Süreklilik',
        wrong: ['Kişilik', 'Parayla ölçülme', 'Dönemsellik', 'Tam açıklama'],
        exp: 'Süreklilik kavramı, işletmenin ömrünün sahiplerinin ömründen bağımsız ve sınırsız olduğunu kabul eder.',
        d: 'easy',
      },
      {
        q: 'Yalnızca parayla ifade edilebilen işlemlerin kayda alınması hangi kavramla açıklanır?',
        correct: 'Parayla ölçülme',
        wrong: ['Tutarlılık', 'Önemlilik', 'Özün önceliği', 'Maliyet esası'],
        exp: 'Ortak ölçü birimi para olduğu için parayla ifade edilemeyen olaylar kayda alınmaz.',
        d: 'medium',
      },
      {
        q: 'İşletme ömrünün belirli dönemlere bölünerek sonuçların raporlanması hangi kavramdır?',
        correct: 'Dönemsellik',
        wrong: ['Süreklilik', 'Kişilik', 'Objektiflik', 'Tam açıklama'],
        exp: 'Dönemsellik, gelir ve giderlerin ait oldukları dönemde raporlanmasını sağlar.',
        d: 'medium',
      },
    ],
    [
      {
        q: 'Temel muhasebe denkliği hangisidir?',
        correct: 'Varlıklar = Yabancı Kaynaklar + Özkaynaklar',
        wrong: ['Varlıklar = Gelirler − Giderler', 'Özkaynaklar = Varlıklar + Borçlar', 'Gelirler = Varlıklar + Giderler', 'Borçlar = Varlıklar + Özkaynaklar'],
        exp: 'İşletmenin sahip olduğu her şey ya borçla (yabancı kaynak) ya da sahiplerin katkısıyla (özkaynak) finanse edilmiştir.',
        d: 'easy',
      },
      {
        q: 'Varlıkları 500.000 TL, yabancı kaynakları 200.000 TL olan işletmenin özkaynakları ne kadardır?',
        correct: '300.000 TL',
        wrong: ['700.000 TL', '200.000 TL', '500.000 TL', '250.000 TL'],
        exp: 'Özkaynaklar = Varlıklar − Yabancı Kaynaklar = 500.000 − 200.000 = 300.000 TL.',
        d: 'medium',
      },
      {
        q: 'Bilanço neyi gösterir?',
        correct: 'Belirli bir tarihteki varlıkları ve kaynakları',
        wrong: ['Bir dönemdeki gelir ve giderleri', 'Yalnızca nakit girişlerini', 'Personel listesini', 'Satış hedeflerini'],
        exp: 'Bilanço bir anın fotoğrafıdır; dönem sonuçlarını gelir tablosu gösterir.',
        d: 'easy',
      },
      {
        q: 'Aşağıdakilerden hangisi dönen varlıktır?',
        correct: 'Kasa',
        wrong: ['Binalar', 'Taşıtlar', 'Arazi', 'Demirbaşlar'],
        exp: 'Kasa bir yıl içinde paraya dönüşebilen (zaten nakit olan) bir varlıktır; diğerleri duran varlıktır.',
        d: 'medium',
      },
      {
        q: 'Kullanılan banka kredisi bilançoda nerede yer alır?',
        correct: 'Pasifte, yabancı kaynaklarda',
        wrong: ['Aktifte, dönen varlıklarda', 'Aktifte, duran varlıklarda', 'Özkaynaklarda', 'Bilançoda yer almaz'],
        exp: 'Kredi işletmenin bir borcudur; borçlar pasifte yabancı kaynaklar arasında gösterilir.',
        d: 'medium',
      },
    ],
    [
      {
        q: 'Bir hesabın sol tarafına ne ad verilir?',
        correct: 'Borç',
        wrong: ['Alacak', 'Bakiye', 'Kaynak', 'Sermaye'],
        exp: 'Hesabın sol tarafı borç, sağ tarafı alacak olarak adlandırılır.',
        d: 'easy',
      },
      {
        q: 'Çift taraflı kayıt ilkesine göre hangisi doğrudur?',
        correct: 'Her işlemde borç ve alacak tutarları eşit olmalıdır',
        wrong: ['Her işlem iki kez yazılır', 'Yalnızca nakit işlemleri kaydedilir', 'Her işlem iki deftere farklı tutarla yazılır', 'Borç toplamı alacaktan her zaman büyüktür'],
        exp: 'Her işlem en az bir hesabın borcuna ve en az bir hesabın alacağına eşit tutarla kaydedilir.',
        d: 'medium',
      },
      {
        q: 'Aktif karakterli bir hesap nasıl artar?',
        correct: 'Borç tarafına yazılarak',
        wrong: ['Alacak tarafına yazılarak', 'Bakiyesi silinerek', 'Pasif hesaba aktarılarak', 'Hiç değişmez'],
        exp: 'Aktif hesaplar borç tarafında artar, alacak tarafında azalır.',
        d: 'medium',
      },
      {
        q: 'İşlemlerin tarih sırasıyla kaydedildiği defter hangisidir?',
        correct: 'Yevmiye defteri',
        wrong: ['Büyük defter', 'Envanter defteri', 'Bilanço', 'Gelir tablosu'],
        exp: 'Yevmiye defteri tarih sırasını, büyük defter ise hesap bazında toplanmış kayıtları gösterir.',
        d: 'easy',
      },
      {
        q: 'Kasadan bankaya 10.000 TL yatırıldığında doğru kayıt hangisidir?',
        correct: 'Bankalar hesabı borç, Kasa hesabı alacak',
        wrong: ['Kasa hesabı borç, Bankalar hesabı alacak', 'Bankalar ve Kasa hesapları borç', 'Kasa alacak, Sermaye borç', 'Kayıt yapılmaz'],
        exp: 'Banka (aktif) arttığı için borçlanır, kasa (aktif) azaldığı için alacaklanır.',
        d: 'hard',
      },
    ],
    [
      {
        q: 'Gelir tablosu neyi gösterir?',
        correct: 'Bir dönemdeki gelir, gider ve kâr/zararı',
        wrong: ['Belirli bir tarihteki varlıkları', 'Ortakların listesini', 'Yalnızca borçları', 'Banka hesap hareketlerini'],
        exp: 'Gelir tablosu dönemsel faaliyet sonucunu özetler.',
        d: 'easy',
      },
      {
        q: 'Gelirleri 80.000 TL, giderleri 50.000 TL olan işletmenin dönem kârı ne kadardır?',
        correct: '30.000 TL',
        wrong: ['130.000 TL', '50.000 TL', '80.000 TL', '25.000 TL'],
        exp: 'Dönem kârı = Gelirler − Giderler = 80.000 − 50.000 = 30.000 TL.',
        d: 'easy',
      },
      {
        q: 'Brüt satış kârı nasıl hesaplanır?',
        correct: 'Net satışlar − Satışların maliyeti',
        wrong: ['Net satışlar + Faaliyet giderleri', 'Varlıklar − Borçlar', 'Özkaynaklar − Kâr', 'Satışlar × Vergi oranı'],
        exp: 'Satılan malın maliyeti net satışlardan düşülerek brüt satış kârına ulaşılır.',
        d: 'medium',
      },
      {
        q: '"Bir dönemin filmi" olarak nitelendirilen mali tablo hangisidir?',
        correct: 'Gelir tablosu',
        wrong: ['Bilanço', 'Mizan', 'Envanter', 'Yevmiye defteri'],
        exp: 'Bilanço bir anı, gelir tablosu bir dönem boyunca olanları gösterir.',
        d: 'medium',
      },
      {
        q: 'Giderler gelirlerden fazlaysa dönem sonucu nedir?',
        correct: 'Dönem zararı',
        wrong: ['Dönem kârı', 'Sermaye artışı', 'Brüt kâr', 'Bilanço denkliği bozulur'],
        exp: 'Gelirler − Giderler negatifse işletme o dönem zarar etmiştir.',
        d: 'easy',
      },
    ],
  ],
};

function buildQuestions(): Question[] {
  const out: Question[] = [];
  Object.entries(bank).forEach(([courseId, units], courseIdx) => {
    units.forEach((questions, unitIdx) => {
      questions.forEach((s, qIdx) => {
        const pos = (courseIdx + unitIdx * 2 + qIdx * 3) % 5;
        const options = [...s.wrong] as string[];
        options.splice(pos, 0, s.correct);
        out.push({
          id: `${courseId}-u${unitIdx + 1}-q${qIdx + 1}`,
          courseId,
          unitId: demoUnitId(courseId, unitIdx + 1),
          question: s.q,
          options,
          correctAnswer: pos,
          explanation: s.exp,
          difficulty: s.d,
          isDemo: true,
        });
      });
    });
  });
  return out;
}

export const DEMO_QUESTIONS: Question[] = buildQuestions();
