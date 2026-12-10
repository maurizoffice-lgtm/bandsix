// POST /api/auth/reset {token, password}
// Sets a new password, signs out all other devices and signs in here.
import { assertSameOrigin, clientIp, handle, HttpError, json, readJson, str } from '../../_lib/app';
import { checkPassword, consumeToken, findById } from '../../_lib/accounts';
import { hashPassword } from '../../_lib/crypto';
import { limit } from '../../_lib/limits';
import { createSession, publicUser } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const body = await readJson(request);
  const password = checkPassword(body.password);
  await limit(env.DB, `reset:ip:${clientIp(request)}`, 20, 3_600_000);
  const userId = await consumeToken(env, str(body.token, 100), 'reset');
  if (!userId) throw new HttpError(400, 'link_invalid');
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ?, email_verified = 1 WHERE id = ?').bind(
      await hashPassword(password),
      userId,
    ),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId),
  ]);
  const cookie = await createSession(env, userId, request);
  const user = await findById(env, userId);
  return json({ ok: true, user: user && publicUser(user) }, 200, { 'set-cookie': cookie });
});
