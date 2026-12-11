// POST /api/admin/unlock {key}  -> second step for the back office (see _lib/admin.ts)
// POST /api/admin/unlock {lock:true} -> ends the back-office session early
import { assertSameOrigin, clientIp, handle, json, readJson, str } from '../../_lib/app';
import { adminCookie, checkAdminKey, clearAdminCookie, requireAdminAccount } from '../../_lib/admin';
import { limit } from '../../_lib/limits';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const auth = await requireAdminAccount(env, request);
  const body = await readJson<{ key?: unknown; lock?: unknown }>(request, 1024);
  if (body.lock === true) return json({ ok: true }, 200, { 'set-cookie': clearAdminCookie() });
  // 5 tries per 15 minutes per account and per network, 20 per day per account.
  await limit(env.DB, `adm:u:${auth.user.id}`, 5, 15 * 60_000);
  await limit(env.DB, `adm:ip:${clientIp(request)}`, 5, 15 * 60_000);
  await limit(env.DB, `adm:d:${auth.user.id}`, 20, 24 * 60 * 60_000);
  if (!(await checkAdminKey(env, str(body.key, 200)))) return json({ ok: false, code: 'wrong_key' }, 403);
  return json({ ok: true }, 200, { 'set-cookie': await adminCookie(env, auth) });
});
