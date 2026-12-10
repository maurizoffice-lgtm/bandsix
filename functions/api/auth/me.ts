// GET /api/auth/me  -> {user} or {user: null}
import { handle, json } from '../../_lib/app';
import { getAuth, publicUser } from '../../_lib/session';

export const onRequestGet = handle(async ({ request, env }) => {
  const a = await getAuth(env, request);
  const google = !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  if (!a) return json({ ok: true, user: null, google });
  return json({ ok: true, user: publicUser(a.user), google }, 200, a.renew ? { 'set-cookie': a.renew } : {});
});
