// POST /api/auth/forgot {email}  (sends a reset link if the account exists; same answer either way)
import { assertSameOrigin, clientIp, handle, HttpError, json, normEmail, readJson } from '../../_lib/app';
import { findByEmail, issueToken, link } from '../../_lib/accounts';
import { limit } from '../../_lib/limits';
import { resetMail, sendMail } from '../../_lib/mail';

export const onRequestPost = handle(async ({ request, env, waitUntil }) => {
  assertSameOrigin(request);
  const email = normEmail((await readJson(request)).email);
  if (!email) throw new HttpError(400, 'bad_email');
  await limit(env.DB, `forgot:ip:${clientIp(request)}`, 20, 3_600_000);
  await limit(env.DB, `forgot:mail:${email}`, 3, 3_600_000);
  const user = await findByEmail(env, email);
  if (user) {
    const token = await issueToken(env, user.id, 'reset');
    waitUntil(sendMail(env, { to: email, ...resetMail(link(request, '/?reset=', token)) }, { kind: 'Passwort zurücksetzen', userId: user.id }));
  }
  return json({ ok: true });
});
