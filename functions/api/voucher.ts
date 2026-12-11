// POST /api/voucher {code}  -> redeems a voucher code for a pass (for testers before the shop opens,
// and later for giveaways). Codes live in the secret VOUCHERS, one per line or comma-separated:
//   CODE=exam:product[:max uses]     e.g.  TESTER-PLUS=toefl:plus:30
import { assertSameOrigin, handle, HttpError, json, now, readJson, str } from '../_lib/app';
import { sha256 } from '../_lib/crypto';
import { limit } from '../_lib/limits';
import { EXAMS, type Exam, loadEntitlements, MAX_MOCKS, type Product, PRODUCTS } from '../_lib/passes';
import { requireAuth } from '../_lib/session';

interface Voucher { exam: Exam; product: Product; max: number }

export function parseVouchers(raw: string | undefined): Map<string, Voucher> {
  const out = new Map<string, Voucher>();
  for (const line of (raw || '').split(/[\n,;]+/)) {
    const m = line.trim().match(/^([A-Za-z0-9_-]{4,40})\s*=\s*(toefl|ielts):(basis|plus|addon|extend)(?::(\d+))?$/);
    if (m && EXAMS.includes(m[2] as Exam) && PRODUCTS.includes(m[3] as Product)) {
      out.set(m[1].toUpperCase(), { exam: m[2] as Exam, product: m[3] as Product, max: m[4] ? Number(m[4]) : 1 });
    }
  }
  return out;
}

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const { user } = await requireAuth(env, request);
  await limit(env.DB, `voucher:${user.id}`, 10, 3_600_000);
  const code = str((await readJson(request)).code, 40).trim().toUpperCase();
  const v = parseVouchers(env.VOUCHERS).get(code);
  if (!v) throw new HttpError(400, 'voucher_invalid');
  const ref = await sha256('voucher:' + code);
  const used = await env.DB.prepare('SELECT COUNT(*) AS n, SUM(user_id = ?) AS mine FROM purchases WHERE source = ? AND instr(ref, ?) = 1')
    .bind(user.id, 'voucher', ref + ':')
    .first<{ n: number; mine: number | null }>();
  if ((used?.mine ?? 0) > 0) throw new HttpError(409, 'voucher_used');
  if ((used?.n ?? 0) >= v.max) throw new HttpError(409, 'voucher_exhausted');
  const t = now();
  if (v.product === 'addon') {
    const ent = (await loadEntitlements(env.DB, user.id, t))[v.exam];
    if (ent.owned >= MAX_MOCKS) throw new HttpError(409, 'all_mocks_owned');
  }
  await env.DB.prepare('INSERT INTO purchases (id, user_id, exam, product, created_at, source, ref, code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(crypto.randomUUID(), user.id, v.exam, v.product, t, 'voucher', `${ref}:${user.id}`, code)
    .run();
  const ent = (await loadEntitlements(env.DB, user.id, t))[v.exam];
  return json({ ok: true, exam: v.exam, product: v.product, entitlement: ent });
});
