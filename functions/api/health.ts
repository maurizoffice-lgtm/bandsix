// GET /api/health  -> which services are switched on. Reveals no secrets and no user data;
// stays reachable while the site is locked so the setup can be checked.
import { handle, json } from '../_lib/app';
import { adminKeyOk, adminList } from '../_lib/admin';

export const onRequestGet = handle(async ({ env }) => {
  let db = false;
  try { db = !!env.DB && (await env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>())?.ok === 1; } catch { db = false; }
  return json({
    ok: true,
    db,
    mail: !!env.RESEND_API_KEY,
    google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    ai: !!env.ANTHROPIC_API_KEY,
    vouchers: !!env.VOUCHERS,
    adminEmails: adminList(env).length,
    adminKey: adminKeyOk(env),
  });
});
