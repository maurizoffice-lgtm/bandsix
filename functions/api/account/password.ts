// POST /api/account/password {current?, password}
// Sets or changes the password (Google-only accounts can add one) and signs out the other devices.
import { assertSameOrigin, handle, HttpError, json, readJson } from '../../_lib/app';
import { checkPassword } from '../../_lib/accounts';
import { hashPassword, verifyPassword } from '../../_lib/crypto';
import { limit } from '../../_lib/limits';
import { requireAuth } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const { user, idHash } = await requireAuth(env, request);
  await limit(env.DB, `password:${user.id}`, 10, 3_600_000);
  const body = await readJson(request);
  const password = checkPassword(body.password);
  if (user.password_hash) {
    const cur = typeof body.current === 'string' ? body.current.slice(0, 200) : '';
    if (!(await verifyPassword(cur, user.password_hash))) throw new HttpError(401, 'bad_credentials');
  }
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(await hashPassword(password), user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND id_hash != ?').bind(user.id, idHash),
  ]);
  return json({ ok: true });
});
