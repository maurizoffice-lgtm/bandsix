// GET /api/admin/overview  -> everything the back office shows (admins only, see _lib/admin.ts)
import { DAY, handle, json, now } from '../../_lib/app';
import { requireAdmin } from '../../_lib/admin';

/** Counts what a person has practised from their synced progress (no answers are read). */
export function practiceSummary(rows: { k: string; v: string }[]) {
  const out: Record<string, { tasks: number; mocks: number; lastBand: number | null }> = {};
  for (const r of rows) {
    const [exam, key] = r.k.split('.');
    if (!['toefl', 'ielts'].includes(exam)) continue;
    const s = (out[exam] ||= { tasks: 0, mocks: 0, lastBand: null });
    try {
      const v = JSON.parse(r.v);
      if (key === 'done' && v && typeof v === 'object') s.tasks = Object.keys(v).length;
      if (key === 'history' && Array.isArray(v)) {
        s.mocks = v.length;
        const last = v[v.length - 1];
        if (last && last.overall != null && Number.isFinite(Number(last.overall))) s.lastBand = Number(last.overall);
      }
    } catch { /* ignore broken rows */ }
  }
  return out;
}

export const onRequestGet = handle(async ({ request, env }) => {
  const admin = await requireAdmin(env, request);
  const t = now(), db = env.DB;
  const users = await db.prepare(`SELECT u.id, u.email, u.name, u.email_verified, u.google_sub IS NOT NULL AS google, u.created_at, u.last_login_at, u.news_opt_in,
      (SELECT MAX(last_seen) FROM sessions s WHERE s.user_id = u.id) AS last_seen,
      (SELECT COUNT(*) FROM ai_calls a WHERE a.user_id = u.id) AS ai_calls
    FROM users u ORDER BY u.created_at DESC LIMIT 1000`).all<Record<string, any>>();
  const purchases = await db.prepare('SELECT user_id, exam, product, created_at, source, code FROM purchases ORDER BY created_at DESC LIMIT 5000').all<Record<string, any>>();
  const progress = await db.prepare("SELECT user_id, k, v FROM progress WHERE deleted = 0 AND (k LIKE '%.done' OR k LIKE '%.history')").all<{ user_id: string; k: string; v: string }>();
  const mails = await db.prepare('SELECT m.user_id, m.to_addr, m.kind, m.subject, m.ok, m.created_at FROM mail_log m ORDER BY m.created_at DESC LIMIT 300').all<Record<string, any>>();
  const ai = await db.prepare('SELECT COUNT(*) AS n, SUM(in_tokens) AS inT, SUM(out_tokens) AS outT FROM ai_calls WHERE created_at > ?').bind(t - 30 * DAY).first<{ n: number; inT: number | null; outT: number | null }>();

  const byUserProg = new Map<string, { k: string; v: string }[]>();
  for (const r of progress.results) (byUserProg.get(r.user_id) || byUserProg.set(r.user_id, []).get(r.user_id)!).push(r);
  const byUserBuy = new Map<string, Record<string, any>[]>();
  for (const p of purchases.results) (byUserBuy.get(p.user_id) || byUserBuy.set(p.user_id, []).get(p.user_id)!).push(p);
  const byUserMail = new Map<string, number>();
  for (const m of mails.results) if (m.user_id) byUserMail.set(m.user_id, (byUserMail.get(m.user_id) || 0) + 1);
  const emailOf = new Map(users.results.map((u) => [u.id, u.email]));

  const codes: Record<string, { uses: number; exam: string; product: string }> = {};
  for (const p of purchases.results) if (p.code) { const c = (codes[p.code] ||= { uses: 0, exam: p.exam, product: p.product }); c.uses++; }

  const week = t - 7 * DAY;
  return json({
    admin: admin.email,
    ok: true,
    totals: {
      users: users.results.length,
      verified: users.results.filter((u) => u.email_verified).length,
      newThisWeek: users.results.filter((u) => u.created_at > week).length,
      activeThisWeek: users.results.filter((u) => (u.last_seen || 0) > week).length,
      newsOptIn: users.results.filter((u) => u.news_opt_in).length,
      purchases: purchases.results.filter((p) => p.source !== 'voucher').length,
      vouchers: purchases.results.filter((p) => p.source === 'voucher').length,
      aiCalls30d: ai?.n ?? 0, aiInTokens30d: ai?.inT ?? 0, aiOutTokens30d: ai?.outT ?? 0,
    },
    users: users.results.map((u) => ({
      id: u.id, email: u.email, name: u.name, verified: !!u.email_verified, google: !!u.google, createdAt: u.created_at, lastLogin: u.last_login_at, lastSeen: u.last_seen,
      news: !!u.news_opt_in, aiCalls: u.ai_calls, mails: byUserMail.get(u.id) || 0,
      purchases: (byUserBuy.get(u.id) || []).map((p) => ({ exam: p.exam, product: p.product, at: p.created_at, source: p.source, code: p.code })),
      practice: practiceSummary(byUserProg.get(u.id) || []),
    })),
    codes,
    mails: mails.results.map((m) => ({ email: emailOf.get(m.user_id) || m.to_addr, kind: m.kind, subject: m.subject, ok: !!m.ok, at: m.created_at })),
  });
});
