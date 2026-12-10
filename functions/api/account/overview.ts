// GET /api/account/overview  -> everything the account page shows: profile, passes, purchases, devices
import { handle, json, now } from '../../_lib/app';
import { EXAMS, loadEntitlements } from '../../_lib/passes';
import { publicUser, requireAuth } from '../../_lib/session';
import { aiAllowance } from '../ai';

/** A short, readable device name from the user agent ("Chrome auf Mac"). */
export function deviceName(ua: string | null): string {
  const s = ua || '';
  const browser = /Edg\//.test(s) ? 'Edge' : /Firefox\//.test(s) ? 'Firefox' : /Chrome\//.test(s) ? 'Chrome' : /Safari\//.test(s) ? 'Safari' : 'Browser';
  const os = /iPhone/.test(s) ? 'iPhone' : /iPad/.test(s) ? 'iPad' : /Android/.test(s) ? 'Android' : /Mac OS X|Macintosh/.test(s) ? 'Mac' : /Windows/.test(s) ? 'Windows' : /Linux/.test(s) ? 'Linux' : '';
  return os ? `${browser} auf ${os}` : browser;
}

export const onRequestGet = handle(async ({ request, env }) => {
  const { user, idHash } = await requireAuth(env, request);
  const t = now();
  const ent = await loadEntitlements(env.DB, user.id, t);
  const passes = Object.fromEntries(await Promise.all(EXAMS.map(async (e) => {
    const ai = await aiAllowance(env, user.id, e, ent[e], t);
    return [e, { ...ent[e], aiLeft: ai.train }] as const;
  })));
  const purchases = await env.DB.prepare('SELECT exam, product, created_at, source FROM purchases WHERE user_id = ? ORDER BY created_at DESC LIMIT 100')
    .bind(user.id).all<{ exam: string; product: string; created_at: number; source: string }>();
  const sessions = await env.DB.prepare('SELECT id_hash, created_at, last_seen, user_agent FROM sessions WHERE user_id = ? AND expires_at > ? ORDER BY last_seen DESC')
    .bind(user.id, t).all<{ id_hash: string; created_at: number; last_seen: number; user_agent: string | null }>();
  return json({
    ok: true,
    user: { ...publicUser(user), lastLogin: user.last_login_at ?? null },
    passes,
    purchases: purchases.results.map((p) => ({ exam: p.exam, product: p.product, at: p.created_at, source: p.source })),
    devices: sessions.results.map((s) => ({
      id: s.id_hash.slice(0, 16), current: s.id_hash === idHash, device: deviceName(s.user_agent), since: s.created_at, lastSeen: s.last_seen,
    })),
  });
});
