// AÖF ROTA — AI proxy (Supabase Edge Function, Deno).
//
// The app never holds a model key. Every call carries the JWT of an anonymous Supabase session
// (no personal data). The function checks the user, applies a daily limit, calls an
// OpenAI-compatible chat API with a key kept in Supabase secrets, and returns JSON the app validates.
//
// Actions:
//   chat      { messages, context }            -> { markdown, quiz? }
//   unit      { context }                      -> { summary, keyPoints[] }
//   questions { context, count }               -> { questions[] }
//   cards     { context, count }               -> { cards[] }
//   delete_me {}                               -> { ok }   (removes the anonymous user + usage rows)
//
// Secrets:  AI_API_KEY (required), AI_MODELS ("model-a,model-b", tried in order)
// Optional: AI_BASE_URL (default OpenRouter), AI_DAILY_LIMIT (default 40 per user)
// Deploy:   supabase functions deploy ai-tutor

import { createClient } from 'jsr:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const AI_BASE_URL = (Deno.env.get('AI_BASE_URL') ?? 'https://openrouter.ai/api/v1').replace(/\/$/, '');
const AI_API_KEY = Deno.env.get('AI_API_KEY') ?? Deno.env.get('OPENROUTER_API_KEY') ?? '';
const MODELS = (Deno.env.get('AI_MODELS') ?? Deno.env.get('OPENROUTER_MODELS') ?? '')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);
const DAILY_LIMIT = Number(Deno.env.get('AI_DAILY_LIMIT') ?? '40');

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}
interface Context {
  course: { id: string; name: string; code: string; aim?: string } | null;
  unit: { id: string; title: string; summary?: string; keyPoints?: string[] } | null;
}

const PERSONA = `Sen "AÖF ROTA" uygulamasının yapay zekâ öğretmenisin. Açıköğretim öğrencilerine Türkçe, sabırlı ve net anlatırsın.
- Bilmediğin ya da emin olmadığın bilgiyi uydurma; emin değilsen açıkça söyle.
- Ürettiğin sorular alıştırma sorusudur; asla resmî sınav sorusu olduğunu iddia etme.
- Konu dışı, zararlı ya da kişisel veri isteyen taleplerde nazikçe ders konusuna dön.`;

const CHAT_FORMAT = `Yanıtı kısa bölümlerle ver. Yalnızca şu biçimleri kullan: "## başlık", "- madde", "1. madde", "> ipucu", **kalın**.`;

function contextBlock(ctx: Context): string {
  if (!ctx.course && !ctx.unit) return 'Öğrenci belirli bir ders seçmedi.';
  const lines = [`Ders: ${ctx.course?.name ?? '-'} (${ctx.course?.code ?? '-'}) — Anadolu Üniversitesi Açıköğretim`];
  if (ctx.course?.aim) lines.push(`Dersin amacı: ${ctx.course.aim}`);
  if (ctx.unit) {
    lines.push(`Konu/ünite: ${ctx.unit.title}`);
    if (ctx.unit.summary) lines.push(`Ünite özeti: ${ctx.unit.summary}`);
    if (ctx.unit.keyPoints?.length) lines.push(`Önemli noktalar: ${ctx.unit.keyPoints.join(' | ')}`);
  }
  return lines.join('\n');
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

function readContext(value: unknown): Context {
  const v = (value ?? {}) as Record<string, any>;
  const c = v.course && typeof v.course === 'object' ? v.course : null;
  const u = v.unit && typeof v.unit === 'object' ? v.unit : null;
  return {
    course: c ? { id: str(c.id, 80), name: str(c.name, 160), code: str(c.code, 20), aim: str(c.aim, 600) } : null,
    unit: u
      ? {
          id: str(u.id, 120),
          title: str(u.title, 300),
          summary: str(u.summary, 2000),
          keyPoints: Array.isArray(u.keyPoints) ? u.keyPoints.slice(0, 10).map((k: unknown) => str(k, 200)) : [],
        }
      : null,
  };
}

function readTurns(value: unknown): Turn[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 12) return null;
  const turns: Turn[] = [];
  for (const t of value) {
    if (!t || (t.role !== 'user' && t.role !== 'assistant') || typeof t.content !== 'string') return null;
    turns.push({ role: t.role, content: t.content.slice(0, 4000) });
  }
  return turns;
}

async function callModel(messages: { role: string; content: string }[], maxTokens: number) {
  let lastError = 'no model configured';
  for (const model of MODELS) {
    try {
      const res = await fetch(`${AI_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${AI_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: maxTokens }),
        signal: AbortSignal.timeout(45_000),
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

/** First JSON object in a model reply (tolerates ```json fences and chatter around it). */
function parseJsonObject(text: string): any {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const body = fenced ? fenced[1] : text;
  const start = body.indexOf('{');
  const end = body.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('no json');
  return JSON.parse(body.slice(start, end + 1));
}

function cleanQuestions(raw: any[], ctx: Context) {
  return (raw ?? [])
    .filter(
      (q: any) =>
        typeof q?.question === 'string' &&
        Array.isArray(q.options) &&
        q.options.length === 5 &&
        new Set(q.options.map(String)).size === 5 &&
        Number.isInteger(q.correctAnswer) &&
        q.correctAnswer >= 0 &&
        q.correctAnswer < 5,
    )
    .slice(0, 10)
    .map((q: any) => ({
      id: `ai-${crypto.randomUUID()}`,
      courseId: ctx.course?.id ?? 'ai',
      unitId: ctx.unit?.id ?? 'ai',
      question: String(q.question).slice(0, 600),
      options: q.options.map((o: unknown) => String(o).slice(0, 300)),
      correctAnswer: q.correctAnswer,
      explanation: String(q.explanation ?? '').slice(0, 800),
      difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'medium',
      isDemo: false,
      isAi: true,
    }));
}

const QUESTION_SPEC = `Yalnızca şu JSON nesnesini döndür, başka metin yazma:
{"questions":[{"question":"...","options":["...","...","...","...","..."],"correctAnswer":0,"explanation":"...","difficulty":"easy|medium|hard"}]}
Kurallar: Telif nedeniyle çıkmış sınav sorularını asla kopyalama; müfredat kavramlarından tamamen özgün AÖF tarzı sorular üret. Tam 5 farklı seçenek; correctAnswer doğru seçeneğin 0-4 indeksi; doğru cevabın yeri sorudan soruya değişsin; açıklama 1-2 cümle; Türkçe.`;

async function handle(action: string, body: Record<string, unknown>, ctx: Context) {
  switch (action) {
    case 'chat': {
      const turns = readTurns(body.messages);
      if (!turns) return { status: 400, body: { error: 'invalid_messages' } };
      const last = [...turns].reverse().find((t) => t.role === 'user')?.content ?? '';
      const wantsQuiz = /\bsoru|\btest|quiz|deneme/i.test(last) && !/yanlış (yaptım|cevap)/i.test(last);
      const system = `${PERSONA}\n${CHAT_FORMAT}\n\n${contextBlock(ctx)}${
        wantsQuiz ? `\n\nÖğrenci soru istiyor. Önce 1-2 cümlelik giriş yaz, ardından tek bir \`\`\`json bloğu ver. ${QUESTION_SPEC}` : ''
      }`;
      const { text, model } = await callModel([{ role: 'system', content: system }, ...turns], 2000);
      if (!wantsQuiz) return { status: 200, body: { markdown: text.trim() }, model };
      try {
        const quiz = cleanQuestions(parseJsonObject(text).questions, ctx);
        const intro = text.replace(/```(?:json)?[\s\S]*?```/i, '').trim() || '## Mini test hazır';
        return { status: 200, body: { markdown: intro, quiz: quiz.length ? quiz : undefined }, model };
      } catch {
        return { status: 200, body: { markdown: text.trim() }, model };
      }
    }
    case 'unit': {
      if (!ctx.course || !ctx.unit) return { status: 400, body: { error: 'missing_context' } };
      const prompt = `${contextBlock(ctx)}\n\nBu konu için sınava hazırlanan bir açıköğretim öğrencisine yönelik içerik hazırla. Yalnızca şu JSON nesnesini döndür:
{"summary":"4-6 cümlelik, sade ve doğru konu özeti","keyPoints":["sınavda önemli 4-7 kısa madde"]}`;
      const { text, model } = await callModel([{ role: 'system', content: PERSONA }, { role: 'user', content: prompt }], 1200);
      const parsed = parseJsonObject(text);
      const summary = String(parsed.summary ?? '').slice(0, 2000).trim();
      const keyPoints = (Array.isArray(parsed.keyPoints) ? parsed.keyPoints : []).map((k: unknown) => String(k).slice(0, 200)).slice(0, 8);
      if (!summary) throw new Error('empty summary');
      return { status: 200, body: { summary, keyPoints }, model };
    }
    case 'questions': {
      if (!ctx.course) return { status: 400, body: { error: 'missing_context' } };
      const count = Math.max(1, Math.min(10, Number(body.count) || 5));
      const prompt = `${contextBlock(ctx)}\n\nBu ${ctx.unit ? 'konudan' : 'dersten'} ${count} adet çoktan seçmeli alıştırma sorusu hazırla. Zorluk karışık olsun.\n${QUESTION_SPEC}`;
      const { text, model } = await callModel([{ role: 'system', content: PERSONA }, { role: 'user', content: prompt }], 2600);
      const questions = cleanQuestions(parseJsonObject(text).questions, ctx);
      if (!questions.length) throw new Error('no valid questions');
      return { status: 200, body: { questions }, model };
    }
    case 'cards': {
      if (!ctx.course || !ctx.unit) return { status: 400, body: { error: 'missing_context' } };
      const count = Math.max(3, Math.min(12, Number(body.count) || 8));
      const prompt = `${contextBlock(ctx)}\n\nBu konunun temel kavramlarından ${count} adet bilgi kartı hazırla. Yalnızca şu JSON nesnesini döndür:
{"cards":[{"front":"kavram ya da kısa soru","back":"1-2 cümlelik net cevap"}]}`;
      const { text, model } = await callModel([{ role: 'system', content: PERSONA }, { role: 'user', content: prompt }], 1600);
      const cards = (parseJsonObject(text).cards ?? [])
        .filter((c: any) => typeof c?.front === 'string' && typeof c?.back === 'string' && c.front.trim() && c.back.trim())
        .slice(0, 12)
        .map((c: any) => ({ front: c.front.slice(0, 200), back: c.back.slice(0, 500) }));
      if (!cards.length) throw new Error('no valid cards');
      return { status: 200, body: { cards }, model };
    }
    default:
      return { status: 400, body: { error: 'unknown_action' } };
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: userData } = await userClient.auth.getUser();
  const user = userData?.user;
  if (!user) return json(401, { error: 'session_required' });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'invalid_json' });
  }
  const action = typeof body.action === 'string' ? body.action : 'chat';
  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  if (action === 'delete_me') {
    await admin.from('ai_usage').delete().eq('user_id', user.id);
    const { error } = await admin.auth.admin.deleteUser(user.id);
    return error ? json(500, { error: 'delete_failed' }) : json(200, { ok: true });
  }

  if (!AI_API_KEY || !MODELS.length) return json(503, { error: 'ai_not_configured' });

  const since = new Date(Date.now() - 86_400_000).toISOString();
  const { count } = await admin
    .from('ai_usage')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since);
  if ((count ?? 0) >= DAILY_LIMIT) return json(429, { error: 'daily_limit' });

  try {
    const result = await handle(action, body, readContext(body.context));
    if (result.status === 200) await admin.from('ai_usage').insert({ user_id: user.id, model: result.model ?? 'n/a', ok: true });
    return json(result.status, result.body);
  } catch (e) {
    await admin.from('ai_usage').insert({ user_id: user.id, model: MODELS[0] ?? 'none', ok: false });
    console.error('ai-tutor failed', action, e instanceof Error ? e.message : e);
    return json(502, { error: 'model_unavailable' });
  }
});
