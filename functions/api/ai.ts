// POST /api/ai  -> AI feedback (writing / speaking) and AI-written practice items.
// The browser sends only structured data: which task, which item, the learner's answer. The server
// looks the item up itself where it can, builds the prompt from the trainer's own templates, checks
// login, pass and limits, calls Claude and returns the parsed JSON. It is not a general chatbot.
//
// Limits per account:
// - feedback in training and generated items: the pass's AI allowance per period (Basis 15, Plus 40)
// - feedback on mock test tasks: up to MOCK_CALLS per open mock test per period
// - targeted weakness training needs the Plus pass
// - at most BURST calls per hour and DAILY per day, whatever the pass
import Anthropic from '@anthropic-ai/sdk';
import { type AppEnv, assertSameOrigin, handle, HttpError, json, now, readJson } from '../_lib/app';
import { limit } from '../_lib/limits';
import { type Entitlement, type Exam, loadEntitlements } from '../_lib/passes';
import { requireAuth } from '../_lib/session';
import { sPrompt, wPrompt } from '../_lib/ielts-prompts';
import { GEN_TYPES, SKILL_KEYS, toeflExtra, toeflGenPrompt, toeflGradePrompt, W_CAT_KEYS } from '../_content/toefl-prompts';
import aiItems from '../_content/ai-items.json';
import toeflMocks from '../_content/toefl.json';
import ieltsMocks from '../_content/ielts.json';

export const MOCK_CALLS = 8;
const BURST = 30;
const DAILY = 120;
const MAX_BODY = 48_000;
const DEFAULT_MODEL = 'claude-sonnet-5-5';

type Item = Record<string, unknown>;
type Content = { order: string[]; mocks: Record<string, Record<string, Item[]>> };
const MOCKS: Record<Exam, Content> = { toefl: toeflMocks as Content, ielts: ieltsMocks as Content };
const FIXED = aiItems as Record<Exam, Record<string, Record<string, Item>>>;
const GRADE_TYPES: Record<Exam, Record<string, string>> = {
  toefl: { email: 'email', disc: 'disc', interview: 'interview' },
  ielts: { it1: 'w', it2: 'w', isp1: 's', isp2: 's', isp3: 's' },
};

// ---------- the model call (replaceable in tests) ----------
export type ModelResult = string | { text: string; inTokens?: number; outTokens?: number };
export type ModelCall = (env: AppEnv, prompt: string) => Promise<ModelResult>;
const realCall: ModelCall = async (env, prompt) => {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const msg = await client.beta.messages.create({
      model: env.AI_MODEL || DEFAULT_MODEL,
      max_tokens: 16000,
      output_config: { effort: 'medium' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages: [{ role: 'user', content: prompt }],
    });
    if (msg.stop_reason === 'refusal') throw new HttpError(502, 'refused');
    return {
      text: msg.content.map((b) => (b.type === 'text' ? b.text : '')).join(''),
      inTokens: msg.usage?.input_tokens,
      outTokens: msg.usage?.output_tokens,
    };
  } catch (e) {
    if (e instanceof HttpError) throw e;
    if (e instanceof Anthropic.RateLimitError) throw new HttpError(429, 'rate_limited');
    if (e instanceof Anthropic.APIError) {
      console.error('anthropic error', e.status, e.message);
      throw new HttpError(502, 'upstream_error');
    }
    throw e;
  }
};
let callModel: ModelCall = realCall;
/** Tests only: replace the model call. */
export function setModelCall(fn: ModelCall | null) {
  callModel = fn || realCall;
}

export function parseJson(text: string): unknown {
  const t = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(t); } catch { /* fall through */ }
  const start = t.search(/[[{]/);
  const end = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}'));
  if (start >= 0 && end > start) {
    try { return JSON.parse(t.slice(start, end + 1)); } catch { /* fall through */ }
  }
  throw new HttpError(502, 'invalid_json');
}

// ---------- input checks ----------
const bad = (code = 'bad_request') => new HttpError(400, code);
const isStr = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
function s(v: unknown, max: number): string {
  if (v == null) return '';
  if (!isStr(v, max)) throw new HttpError(413, 'too_large');
  return v;
}
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 10) / 10 : 0);

function cleanAnswer(exam: Exam, a: unknown) {
  const o = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
  const tx = Array.isArray(o.tx) ? o.tx : [];
  const fl = Array.isArray(o.fl) ? o.fl : [];
  if (tx.length > 6 || fl.length > 6) throw bad();
  return {
    text: s(o.text, 8000),
    tx: tx.map((x) => s(x, 3000)),
    fl: fl.map((f) => {
      if (!f || typeof f !== 'object') return null;
      const x = f as Record<string, unknown>;
      return exam === 'toefl'
        ? { wpm: num(x.wpm), latency: num(x.latency), pauses: num(x.pauses) }
        : { secs: num(x.secs), words: num(x.words) };
    }),
  };
}

/** A generated writing task the browser stored (only shape-checked, the learner owns it). */
function cleanGenerated(type: string, x: unknown): Item {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  if (type === 'email') {
    const bullets = Array.isArray(o.bullets) ? o.bullets : [];
    if (!bullets.length || bullets.length > 3) throw bad('bad_item');
    return { situation: s(o.situation, 1200), task: s(o.task, 400), bullets: bullets.map((b) => s(b, 400)) };
  }
  if (type === 'disc') {
    const prof = (o.prof && typeof o.prof === 'object' ? o.prof : {}) as Record<string, unknown>;
    const posts = Array.isArray(o.posts) ? o.posts : [];
    if (posts.length !== 2) throw bad('bad_item');
    return {
      course: s(o.course, 120),
      prof: { name: s(prof.name, 80), text: s(prof.text, 1200) },
      posts: posts.map((p) => {
        const q = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
        return { name: s(q.name, 80), text: s(q.text, 1000) };
      }),
    };
  }
  throw bad('bad_item');
}

/** Finds the item and decides which allowance the call uses. */
function findItem(exam: Exam, type: string, id: string, ent: Entitlement, sent: unknown): { item: Item; bucket: 'train' | 'mock' } {
  const fixed = FIXED[exam][type]?.[id];
  if (fixed) return { item: fixed, bucket: 'train' };
  const c = MOCKS[exam];
  for (let i = 0; i < c.order.length; i++) {
    const hit = (c.mocks[c.order[i]]?.[type] || []).find((x) => x.id === id);
    if (!hit) continue;
    if (!ent.open.includes(i)) throw new HttpError(403, 'mock_locked');
    return { item: hit, bucket: 'mock' };
  }
  if (exam === 'toefl' && /^g[a-z]+[a-z0-9]+$/i.test(id) && sent) return { item: cleanGenerated(type, sent), bucket: 'train' };
  throw new HttpError(404, 'unknown_item');
}

function cleanExtra(x: unknown, ent: Entitlement) {
  if (x == null) return null;
  if (typeof x !== 'object') throw bad();
  const o = x as Record<string, unknown>;
  if (o.mock === true) return { mock: true };
  if (!ent.weakTraining) throw new HttpError(403, 'needs_plus');
  if (typeof o.skill === 'string') {
    if (!SKILL_KEYS.includes(o.skill)) throw bad();
    const ex = Array.isArray(o.examples) ? o.examples.slice(0, 4) : [];
    return {
      skill: o.skill,
      acc: Math.max(0, Math.min(1, num(o.acc))),
      examples: ex.map((e) => {
        const q = (e && typeof e === 'object' ? e : {}) as Record<string, unknown>;
        return { q: s(q.q, 400), your: s(q.your, 300), right: s(q.right, 300) };
      }),
    };
  }
  if (Array.isArray(o.cats)) {
    const cats = o.cats.filter((c): c is string => typeof c === 'string' && W_CAT_KEYS.includes(c)).slice(0, 3);
    if (!cats.length) throw bad();
    return { cats };
  }
  throw bad();
}

// ---------- allowance ----------
async function used(env: AppEnv, userId: string, exam: Exam, bucket: string, since: number): Promise<number> {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM ai_calls WHERE user_id = ? AND exam = ? AND bucket = ? AND created_at >= ?')
    .bind(userId, exam, bucket, since)
    .first<{ n: number }>();
  return r?.n ?? 0;
}

async function take(env: AppEnv, userId: string, exam: Exam, bucket: 'train' | 'mock', ent: Entitlement, t: number): Promise<number> {
  if (bucket === 'train' && !ent.active) throw new HttpError(403, 'needs_pass');
  const max = bucket === 'train' ? ent.aiTrain : ent.mocks * MOCK_CALLS;
  const from = (bucket === 'train' ? ent.since : ent.mockSince) ?? t;
  if ((await used(env, userId, exam, bucket, from)) >= max) throw new HttpError(403, 'quota_exhausted');
  const r = await env.DB.prepare('INSERT INTO ai_calls (user_id, exam, bucket, created_at) VALUES (?, ?, ?, ?) RETURNING id')
    .bind(userId, exam, bucket, t)
    .first<{ id: number }>();
  return r!.id;
}

/** Remaining AI allowance, for the pass panel. */
export async function aiAllowance(env: AppEnv, userId: string, exam: Exam, ent: Entitlement, t: number) {
  if (!ent.active) return { train: 0, trainMax: 0 };
  const u = await used(env, userId, exam, 'train', ent.since ?? t);
  return { train: Math.max(0, ent.aiTrain - u), trainMax: ent.aiTrain };
}

// ---------- handler ----------
export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  if (!env.ANTHROPIC_API_KEY && callModel === realCall) throw new HttpError(503, 'not_configured');
  const { user } = await requireAuth(env, request);
  const body = await readJson(request, MAX_BODY);
  const exam = body.exam;
  if (exam !== 'toefl' && exam !== 'ielts') throw bad();
  const t = now();
  const ent = (await loadEntitlements(env.DB, user.id, t))[exam];
  // A pass, or a mock test pack on its own (AI feedback only in its mock tests).
  if (!ent.active && !ent.mocks) throw new HttpError(403, 'needs_pass');

  let prompt: string;
  let bucket: 'train' | 'mock';
  const type = typeof body.type === 'string' ? body.type : '';
  if (body.task === 'grade') {
    const kind = GRADE_TYPES[exam][type];
    if (!kind) throw bad();
    const id = s(body.id, 80);
    const found = findItem(exam, type, id, ent, body.item);
    bucket = found.bucket;
    const answer = cleanAnswer(exam, body.answer);
    if (exam === 'toefl') {
      const focus = (Array.isArray(body.focus) ? body.focus : []).filter((c): c is string => typeof c === 'string' && W_CAT_KEYS.includes(c)).slice(0, 5);
      prompt = toeflGradePrompt(kind, found.item, answer, focus);
    } else {
      const u = { type, id };
      prompt = kind === 'w' ? wPrompt(u, found.item, answer.text) : sPrompt(u, found.item, answer);
    }
  } else if (body.task === 'generate' && exam === 'toefl') {
    if (!GEN_TYPES.includes(type)) throw bad();
    const count = body.count == null ? null : Number(body.count);
    if (count !== null && !(Number.isInteger(count) && count >= 1 && count <= 8)) throw bad();
    const extra = cleanExtra(body.extra, ent);
    prompt = toeflGenPrompt(type, count, toeflExtra(extra), s(body.avoid, 800));
    bucket = 'train';
  } else {
    throw bad();
  }

  await limit(env.DB, `ai:${user.id}`, BURST, 3_600_000);
  await limit(env.DB, `aiday:${user.id}`, DAILY, 86_400_000);
  const callId = await take(env, user.id, exam, bucket, ent, t);
  try {
    const out = await callModel(env, prompt);
    const r = typeof out === 'string' ? { text: out } : out;
    const result = parseJson(r.text);
    if (r.inTokens != null || r.outTokens != null) {
      await env.DB.prepare('UPDATE ai_calls SET in_tokens = ?, out_tokens = ? WHERE id = ?')
        .bind(r.inTokens ?? null, r.outTokens ?? null, callId).run();
    }
    return json({ ok: true, result });
  } catch (e) {
    // A failed call does not count against the allowance.
    await env.DB.prepare('DELETE FROM ai_calls WHERE id = ?').bind(callId).run();
    throw e;
  }
});
