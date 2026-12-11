// POST /api/auth/login {email, password}
import { assertSameOrigin, clientIp, handle, HttpError, json, normEmail, readJson } from '../../_lib/app';
import { findByEmail, issueToken, link } from '../../_lib/accounts';
import { DUMMY_HASH, verifyPassword } from '../../_lib/crypto';
import { limit } from '../../_lib/limits';
import { sendMail, verifyMail } from '../../_lib/mail';
import { createSession, publicUser } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env, waitUntil }) => {
  assertSameOrigin(request);
  const body = await readJson(request);
  const email = normEmail(body.email);
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
  if (!email || !password) throw new HttpError(400, 'bad_credentials');
  await limit(env.DB, `login:ip:${clientIp(request)}`, 30, 900_000);
  await limit(env.DB, `login:mail:${email}`, 10, 900_000);

  const user = await findByEmail(env, email);
  const ok = await verifyPassword(password, user?.password_hash || DUMMY_HASH);
  if (!user || !user.password_hash || !ok) throw new HttpError(401, 'bad_credentials');

  if (!user.email_verified) {
    await limit(env.DB, `verify-resend:${email}`, 3, 3_600_000).then(
      async () => {
        const token = await issueToken(env, user.id, 'verify');
        waitUntil(sendMail(env, { to: email, ...verifyMail(link(request, '/api/auth/verify?t=', token)) }, { kind: 'Bestätigung', userId: user.id }));
      },
      () => undefined,
    );
    throw new HttpError(403, 'unverified');
  }
  const cookie = await createSession(env, user.id, request);
  return json({ ok: true, user: publicUser(user) }, 200, { 'set-cookie': cookie });
});
