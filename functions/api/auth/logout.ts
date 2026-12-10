// POST /api/auth/logout  (signs out this device)
import { assertSameOrigin, handle, json } from '../../_lib/app';
import { getAuth, clearSessionCookie } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const a = await getAuth(env, request);
  if (a) await env.DB.prepare('DELETE FROM sessions WHERE id_hash = ?').bind(a.idHash).run();
  return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie() });
});
