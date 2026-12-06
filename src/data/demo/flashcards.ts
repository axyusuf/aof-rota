/** DEMO FLASHCARDS. Written for this app; flagged `isDemo`. */
import type { Flashcard } from '@/types/models';

import { demoUnitId } from './courses';

type Seed = [unitOrder: number, front: string, back: string];

const seeds: Record<string, Seed[]> = {
  'demo-tbt': [
    [1, 'CPU', 'Merkezi İşlem Birimi: programların komutlarını yürüten ana birim.'],
    [1, 'RAM neden "geçici" bellektir?', 'Elektrik kesildiğinde içeriği silinir; yalnızca çalışan verileri tutar.'],
    [1, '1 bayt', '8 bit.'],
    [2, 'İşletim sistemi', 'Donanım ile kullanıcı/uygulamalar arasında köprü kuran, kaynakları yöneten temel yazılım.'],
    [2, 'Sürücü (driver)', 'İşletim sisteminin belirli bir donanımla iletişim kurmasını sağlayan yazılım.'],
    [3, 'DNS', 'Alan adlarını (ornek.com) IP adreslerine çeviren sistem.'],
    [3, 'LAN ve WAN farkı', 'LAN yerel alanı (bina, kampüs), WAN geniş coğrafyayı kapsar. İnternet en büyük WAN’dır.'],
    [4, 'Bilgi güvenliğinin üç ilkesi', 'Gizlilik, bütünlük, erişilebilirlik.'],
    [4, 'Oltalama (phishing)', 'Sahte e-posta veya siteyle kullanıcının bilgilerini ele geçirme girişimi.'],
  ],
  'demo-iktisat': [
    [1, 'Fırsat maliyeti', 'Bir seçim yapılırken vazgeçilen en iyi alternatifin değeri.'],
    [1, 'Kıtlık', 'Sınırsız ihtiyaçlara karşın kaynakların sınırlı olması; iktisadın temel sorunu.'],
    [1, 'Üretim faktörleri', 'Emek, sermaye, doğal kaynaklar, girişimcilik.'],
    [2, 'Talep yasası', 'Diğer koşullar sabitken fiyat arttıkça talep edilen miktar azalır.'],
    [2, 'Piyasa dengesi', 'Arz ve talep eğrilerinin kesiştiği nokta; denge fiyatı ve miktarı.'],
    [3, 'Fiyat esnekliği formülü', '%Δ talep edilen miktar / %Δ fiyat.'],
    [3, '|e| > 1', 'Talep esnektir: miktar fiyattan oransal olarak daha çok değişir.'],
    [4, 'Oligopol', 'Az sayıda büyük firmanın birbirinin kararlarını izlediği piyasa.'],
  ],
  'demo-muhasebe': [
    [1, 'Kişilik kavramı', 'İşletme ile sahipleri ayrı kişiler kabul edilir.'],
    [1, 'Süreklilik kavramı', 'İşletmenin faaliyetlerini süresiz sürdüreceği varsayılır.'],
    [2, 'Temel denklik', 'Varlıklar = Yabancı Kaynaklar + Özkaynaklar.'],
    [2, 'Bilanço', 'Belirli bir tarihteki varlıkları ve kaynakları gösteren tablo ("anın fotoğrafı").'],
    [3, 'Hesabın sol tarafı', 'Borç. Sağ taraf alacaktır.'],
    [3, 'Çift taraflı kayıt', 'Her işlemde borç ve alacak toplamları eşittir.'],
    [4, 'Dönem kârı', 'Gelirler − Giderler.'],
    [4, 'Brüt satış kârı', 'Net satışlar − Satışların maliyeti.'],
  ],
};

export function buildDemoFlashcards(nowIso: string): Flashcard[] {
  const out: Flashcard[] = [];
  for (const [courseId, cards] of Object.entries(seeds)) {
    cards.forEach(([unitOrder, front, back], i) => {
      out.push({
        id: `${courseId}-card${i + 1}`,
        courseId,
        unitId: demoUnitId(courseId, unitOrder),
        front,
        back,
        box: 1,
        nextReviewAt: nowIso,
        lastReviewedAt: null,
        reviewCount: 0,
        isDemo: true,
        createdAt: nowIso,
      });
    });
  }
  return out;
}
