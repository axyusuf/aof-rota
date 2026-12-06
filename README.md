# AÖF ROTA

> Sınava değil, başarıya hazırlan.

Açıköğretim öğrencileri için yapay zekâ destekli çalışma asistanı: dersler ve üniteler, AI öğretmen, süreli sınav simülatörü, aralıklı tekrar kartları, otomatik çalışma planı ve istatistikler. Tek bir uygulamada.

Kayıt ve kişisel bilgi gerekmez: öğrenci uygulamayı açar ve çalışacağı dersleri seçer. Ad, doğum tarihi gibi hiçbir kişisel veri istenmez ve saklanmaz.

Uygulama bağımsızdır; herhangi bir üniversitenin resmî uygulaması değildir. "Demo" etiketli dersler, sorular ve kartlar örnek amaçlıdır.

## Teknoloji

- **Uygulama:** Expo SDK 58, React Native 0.88, React 19.3 (React Compiler açık), TypeScript 6, Expo Router (`src/app`).
- **Durum ve veri:** Zustand + AsyncStorage (cihazda kalıcı), TanStack Query (içerik servisi).
- **Formlar:** React Hook Form + Zod.
- **Arayüz:** i18next (TR; EN için hazır yapı), lucide-react-native, react-native-svg grafikleri, Reanimated.
- **Bulut (isteğe bağlı):** Supabase (e-posta hesabı, RLS'li şema, `ai-tutor` Edge Function).

## Kurulum

Makinedeki global Node 20 olduğu için proje kendi Node 22'sini `.tools/node` altında taşır (gitignored).

```powershell
cd Desktop\aof-rota
. .\scripts\dev-env.ps1   # bu terminalde Node 22'yi etkinleştirir
npm install
npm start                 # QR → telefonda Expo Go (SDK 58)
npm run web               # tarayıcıda dene
```

`.tools/node` yoksa: Node 22.13+ "Windows Binary (.zip)" indirip içeriğini `.tools\node` altına açın.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run check` | Tip kontrolü, lint ve birim testleri |
| `npm test` | Jest birim testleri (`__tests__/`) |
| `npm run doctor` | `expo-doctor` bağımlılık kontrolü |

## Mimari

```
src/app/            Expo Router ekranları (5 sekme + yığın ekranları)
src/components/     ui/ (tasarım sistemi), route/ (imza: rota hattı), charts/, tutor/, plan/, cards/
src/store/          Tek Zustand store'u, AsyncStorage'a kalıcı
src/lib/            Saf mantık: plan üreteci, Leitner, seri, puanlama, istatistik, tarih
src/services/ai/    AiProvider arayüzü, MockAiProvider (cihazda), EdgeAiProvider, tutorSession
src/services/       content (soru bankası), supabase/ (istemci, auth, güvenli oturum deposu)
src/data/demo/      Demo dersler, 60 soru, kartlar (hepsi isDemo)
src/i18n/tr.ts      Tüm arayüz metinleri (anahtarların kaynağı)
supabase/           migrations/ (RLS'li şema), functions/ai-tutor (model proxy'si)
```

- **Local-first:** Her şey Supabase olmadan çalışır. Supabase ayarları eklenince Profil → Hesap'tan e-posta ile giriş açılır. Bulut senkronu sonraki faz.
- **AI anahtarı uygulamada asla yer almaz.** `EXPO_PUBLIC_AI_MODE=edge` olduğunda giriş yapmış kullanıcının istekleri `ai-tutor` Edge Function'ına gider. Fonksiyon kullanıcıyı doğrular, günlük limiti uygular ve modeli Supabase secret'taki anahtarla çağırır. Giriş yapılmamışsa ya da mod `mock` ise cihazdaki "Demo AI" yanıt verir.
- **Plan üreteci** (`src/lib/planGenerator.ts`): Tamamlanmamış üniteleri dersler arasında dönüşümlü olarak günlere dağıtır. Her ünite bir "oku" ve bir "ünite testi" görevi olur. Son 1–2 gün deneme sınavına ayrılır. Görev tamamlanınca ünite ilerlemesi, günlük dakika ve seri otomatik güncellenir.

## Supabase'i bağlama (isteğe bağlı)

1. Bir Supabase projesi oluşturun.
2. `.env.example` dosyasını `.env` olarak kopyalayın; URL ve publishable key'i girin.
3. Şemayı uygulayın: `npx supabase db push` (veya SQL Editor'de `supabase/migrations/*.sql`).
4. Gerçek AI için:
   ```bash
   npx supabase secrets set OPENROUTER_API_KEY=... OPENROUTER_MODELS="model-a,model-b"
   npx supabase functions deploy ai-tutor
   ```
   Ardından `.env` içinde `EXPO_PUBLIC_AI_MODE=edge` yapın.
