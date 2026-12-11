// POST /api/account/delete {password?}  (deletes the account and all its data)
import { assertSameOrigin, handle, HttpError, json, readJson } from '../../_lib/app';
import { verifyPassword } from '../../_lib/crypto';
import { limit } from '../../_lib/limits';
import { clearSessionCookie, requireAuth } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const { user } = await requireAuth(env, request);
  const body = await readJson(request);
  await limit(env.DB, `delete:${user.id}`, 5, 900_000);
  if (user.password_hash) {
    const pw = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
    if (!(await verifyPassword(pw, user.password_hash))) throw new HttpError(401, 'bad_credentials');
  }
  await env.DB.batch(
    ['progress', 'sessions', 'email_tokens', 'purchases', 'ai_calls', 'mail_log'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(user.id))
      .concat(env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id)),
  );
  return json({ ok: true }, 200, { 'set-cookie': clearSessionCookie() });
});
