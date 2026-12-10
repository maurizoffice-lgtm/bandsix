// GET /api/account/export  -> all data stored for this account as a JSON download (GDPR Art. 15/20)
import { handle, now } from '../../_lib/app';
import { limit } from '../../_lib/limits';
import { publicUser, requireAuth } from '../../_lib/session';
import { deviceName } from './overview';

export const onRequestGet = handle(async ({ request, env }) => {
  const { user } = await requireAuth(env, request);
  await limit(env.DB, `export:${user.id}`, 10, 3_600_000);
  const all = async <T>(sql: string) => (await env.DB.prepare(sql).bind(user.id).all<T>()).results;
  const progress = await all<{ k: string; v: string; updated_at: number }>('SELECT k, v, updated_at FROM progress WHERE user_id = ? AND deleted = 0 ORDER BY k');
  const data = {
    exportedAt: new Date(now()).toISOString(),
    account: { ...publicUser(user), adultConfirmedAt: (user as { adult_confirmed_at?: number }).adult_confirmed_at ?? null, lastLogin: user.last_login_at ?? null },
    purchases: await all('SELECT exam, product, created_at, source FROM purchases WHERE user_id = ? ORDER BY created_at'),
    aiCalls: await all('SELECT exam, bucket, created_at FROM ai_calls WHERE user_id = ? ORDER BY created_at'),
    devices: (await all<{ created_at: number; last_seen: number; user_agent: string | null }>('SELECT created_at, last_seen, user_agent FROM sessions WHERE user_id = ?'))
      .map((s) => ({ device: deviceName(s.user_agent), since: s.created_at, lastSeen: s.last_seen })),
    progress: Object.fromEntries(progress.map((p) => { let v: unknown = p.v; try { v = JSON.parse(p.v); } catch { /* keep text */ } return [p.k, v]; })),
  };
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': 'attachment; filename="prepvio-daten.json"',
      'cache-control': 'no-store',
    },
  });
});
