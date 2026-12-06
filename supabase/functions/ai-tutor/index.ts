// AÖF ROTA — AI tutor proxy (Supabase Edge Function, Deno).
//
// The mobile app never holds a model key. It calls this function with the user's JWT; the function
// checks the user, applies a daily limit, calls the model provider with a key stored in Supabase
// secrets, and returns `{ markdown, quiz? }` in the shape the app's EdgeAiProvider validates.
//
// Secrets:  supabase secrets set OPENROUTER_API_KEY=... OPENROUTER_MODELS="model-a,model-b"
// Optional: AI_DAILY_LIMIT (default 60)
// Deploy:   supabase functions deploy ai-tutor

import { createClient } from 'jsr:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY') ?? '';
const MODELS = (Deno.env.get('OPENROUTER_MODELS') ?? '').split(',').map((m) => m.trim()).filter(Boolean);
const DAILY_LIMIT = Number(Deno.env.get('AI_DAILY_LIMIT') ?? '60');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}
interface Context {
  course: { id: string; name: string; code: string } | null;
  unit: { id: string; title: string; summary: string; keyPoints: string[] } | null;
}

const SYSTEM_PROMPT = `Sen "AÖF ROTA" uygulamasının yapay zekâ öğretmenisin. Açıköğretim öğrencilerine Türkçe, sabırlı ve net anlatırsın.
Kurallar:
- Yanıtı kısa bölümlerle ver. Yalnızca şu biçimleri kullan: "## başlık", "- madde", "1. madde", "> ipucu", **kalın**.
- Bilmediğin ya da emin olmadığın bilgiyi uydurma; emin değilsen söyle.
- Ürettiğin soruları resmî sınav sorusu gibi sunma; bunlar alıştırma sorusudur.
- Konu dışı, zararlı ya da kişisel veri isteyen taleplere kibarca çalışma konusuna dönerek yanıt ver.`;

const QUIZ_INSTRUCTIONS = `Öğrenci soru/test istiyor. Önce 1-2 cümlelik kısa bir giriş yaz, ardından TEK bir \`\`\`json kod bloğu ver:
{"questions":[{"question":"...","options":["A","B","C","D","E"],"correctAnswer":0,"explanation":"...","difficulty":"easy|medium|hard"}]}
- Tam olarak 5 seçenek, correctAnswer 0-4 arası indeks. En fazla 10 soru.`;

function contextBlock(ctx: Context): string {
  if (!ctx.course && !ctx.unit) return 'Öğrenci belirli bir ders seçmedi.';
  const lines = [`Ders: ${ctx.course?.name ?? '-'} (${ctx.course?.code ?? '-'})`];
  if (ctx.unit) {
    lines.push(`Ünite: ${ctx.unit.title}`);
    if (ctx.unit.summary) lines.push(`Ünite özeti: ${ctx.unit.summary}`);
    if (ctx.unit.keyPoints?.length) lines.push(`Önemli noktalar: ${ctx.unit.keyPoints.join(' | ')}`);
  }
  return lines.join('\n');
}

function validTurns(value: unknown): Turn[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 12) return null;
  const turns: Turn[] = [];
  for (const t of value) {
    if (!t || (t.role !== 'user' && t.role !== 'assistant') || typeof t.content !== 'string') return null;
    turns.push({ role: t.role, content: t.content.slice(0, 4000) });
  }
  return turns;
}

async function callModel(messages: { role: string; content: string }[]): Promise<{ text: string; model: string }> {
  let lastError = 'no model configured';
  for (const model of MODELS) {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: 1800 }),
        signal: AbortSignal.timeout(40_000),
      });
      if (!res.ok) {
        lastError = `${model}: HTTP ${res.status}`;
        continue;
      }
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (typeof text === 'string' && text.trim()) return { text, model };
      lastError = `${model}: empty reply`;
    } catch (e) {
      lastError = `${model}: ${e instanceof Error ? e.message : 'error'}`;
    }
  }
  throw new Error(lastError);
}

function extractQuiz(text: string, ctx: Context) {
  const match = /```json\s*([\s\S]*?)```/i.exec(text);
  if (!match) return { markdown: text.trim(), quiz: undefined };
  try {
    const parsed = JSON.parse(match[1]);
    const quiz = (parsed.questions ?? [])
      .filter(
        (q: any) =>
          typeof q.question === 'string' &&
          Array.isArray(q.options) &&
          q.options.length === 5 &&
          Number.isInteger(q.correctAnswer) &&
          q.correctAnswer >= 0 &&
          q.correctAnswer < 5,
      )
      .slice(0, 10)
      .map((q: any) => ({
        id: `ai-${crypto.randomUUID()}`,
        courseId: ctx.course?.id ?? 'ai',
        unitId: ctx.unit?.id ?? 'ai',
        question: String(q.question),
        options: q.options.map(String),
        correctAnswer: q.correctAnswer,
        explanation: String(q.explanation ?? ''),
        difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
        // AI-generated and unverified: the app shows these with the demo label.
        isDemo: true,
      }));
    const intro = text.replace(match[0], '').trim() || '## Mini test hazır';
    return { markdown: intro, quiz: quiz.length ? quiz : undefined };
  } catch {
    return { markdown: text.replace(match[0], '').trim(), quiz: undefined };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!OPENROUTER_API_KEY || !MODELS.length) return json(503, { error: 'ai_not_configured' });

  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: userData } = await userClient.auth.getUser();
  const user = userData?.user;
  if (!user) return json(401, { error: 'sign_in_required' });

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { count } = await admin
    .from('ai_usage')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since);
  if ((count ?? 0) >= DAILY_LIMIT) return json(429, { error: 'daily_limit' });

  let body: { messages?: unknown; context?: Context };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'invalid_json' });
  }
  const turns = validTurns(body.messages);
  if (!turns) return json(400, { error: 'invalid_messages' });
  const ctx: Context = { course: body.context?.course ?? null, unit: body.context?.unit ?? null };
  const lastUser = [...turns].reverse().find((t) => t.role === 'user')?.content ?? '';
  const wantsQuiz = /\bsoru|\btest|quiz|deneme/i.test(lastUser) && !/yanlış (yaptım|cevap)/i.test(lastUser);

  const messages = [
    { role: 'system', content: `${SYSTEM_PROMPT}\n\n${contextBlock(ctx)}${wantsQuiz ? `\n\n${QUIZ_INSTRUCTIONS}` : ''}` },
    ...turns,
  ];

  try {
    const { text, model } = await callModel(messages);
    await admin.from('ai_usage').insert({ user_id: user.id, model, ok: true });
    return json(200, wantsQuiz ? extractQuiz(text, ctx) : { markdown: text.trim() });
  } catch (e) {
    await admin.from('ai_usage').insert({ user_id: user.id, model: MODELS[0] ?? 'none', ok: false });
    console.error('ai-tutor failed', e instanceof Error ? e.message : e);
    return json(502, { error: 'model_unavailable' });
  }
});
