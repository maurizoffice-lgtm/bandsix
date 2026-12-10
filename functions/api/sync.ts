// GET  /api/sync?since=T   -> progress keys changed after T (server time), incl. deletions
// POST /api/sync {set: {key: value}, del: [key]}  -> stores this device's changes
// Progress is the trainer's own browser storage (keys "toefl.*" and "ielts.*"), mirrored per account.
import { assertSameOrigin, handle, HttpError, json, now, readJson } from '../_lib/app';
import { requireAuth } from '../_lib/session';

const KEY = /^(toefl|ielts)\.[A-Za-z0-9_.\-]{1,80}$/;
const MAX_VALUE = 1_000_000;
const MAX_BODY = 4_000_000;
const MAX_KEYS = 300;

export const onRequestGet = handle(async ({ request, env }) => {
  const { user, renew } = await requireAuth(env, request);
  const since = Math.max(0, Number(new URL(request.url).searchParams.get('since')) || 0);
  const t = now();
  const rows = await env.DB.prepare('SELECT k, v, deleted, updated_at FROM progress WHERE user_id = ? AND updated_at > ?')
    .bind(user.id, since)
    .all<{ k: string; v: string; deleted: number; updated_at: number }>();
  const set: Record<string, string> = {};
  const del: string[] = [];
  for (const r of rows.results) {
    if (r.deleted) del.push(r.k);
    else set[r.k] = r.v;
  }
  return json({ ok: true, now: t, set, del }, 200, renew ? { 'set-cookie': renew } : {});
});

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const { user } = await requireAuth(env, request);
  const body = await readJson<{ set?: unknown; del?: unknown }>(request, MAX_BODY);
  const set = body.set && typeof body.set === 'object' ? (body.set as Record<string, unknown>) : {};
  const del = Array.isArray(body.del) ? body.del : [];
  const t = now();
  const stmts: D1PreparedStatement[] = [];
  const upsert = `INSERT INTO progress (user_id, k, v, deleted, updated_at) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, k) DO UPDATE SET v = excluded.v, deleted = excluded.deleted, updated_at = excluded.updated_at`;
  for (const [k, v] of Object.entries(set)) {
    if (!KEY.test(k) || typeof v !== 'string' || v.length > MAX_VALUE) throw new HttpError(400, 'bad_key');
    stmts.push(env.DB.prepare(upsert).bind(user.id, k, v, 0, t));
  }
  for (const k of del) {
    if (typeof k !== 'string' || !KEY.test(k)) throw new HttpError(400, 'bad_key');
    stmts.push(env.DB.prepare(upsert).bind(user.id, k, '', 1, t));
  }
  if (stmts.length > MAX_KEYS) throw new HttpError(413, 'too_many_keys');
  if (stmts.length) {
    const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM progress WHERE user_id = ?').bind(user.id).first<{ n: number }>();
    if ((count?.n ?? 0) + stmts.length > MAX_KEYS * 2) throw new HttpError(413, 'too_many_keys');
    await env.DB.batch(stmts);
  }
  return json({ ok: true, now: t });
});
