// POST /api/auth/register {email, password}
// Creates an account and sends a confirmation link. The answer never tells whether the address is taken.
import { assertSameOrigin, clientIp, fail, handle, HttpError, json, normEmail, now, readJson } from '../../_lib/app';
import { checkPassword, findByEmail, issueToken, link, newUserId } from '../../_lib/accounts';
import { hashPassword } from '../../_lib/crypto';
import { limit } from '../../_lib/limits';
import { existsMail, sendMail, verifyMail } from '../../_lib/mail';

export const onRequestPost = handle(async ({ request, env, waitUntil }) => {
  assertSameOrigin(request);
  const body = await readJson(request);
  const email = normEmail(body.email);
  if (!email) throw new HttpError(400, 'bad_email');
  const password = checkPassword(body.password);
  // Prepvio is only for adults (terms + AI provider rules): the box must be ticked.
  if (body.adult !== true) throw new HttpError(400, 'adult_required');
  await limit(env.DB, `reg:ip:${clientIp(request)}`, 10, 3_600_000);
  await limit(env.DB, `reg:mail:${email}`, 3, 3_600_000);

  const existing = await findByEmail(env, email);
  if (existing && (existing.email_verified || existing.google_sub)) {
    const token = await issueToken(env, existing.id, 'reset');
    waitUntil(sendMail(env, { to: email, ...existsMail(link(request, '/?reset=', token)) }, { kind: 'Konto existiert schon', userId: existing.id }));
    return json({ ok: true, pending: 'verify' });
  }

  const hash = await hashPassword(password);
  let userId: string;
  if (existing) {
    // Unconfirmed account (e.g. typo or someone else used this address): the person who
    // can read the mailbox decides the password.
    userId = existing.id;
    await env.DB.prepare('UPDATE users SET password_hash = ?, adult_confirmed_at = ? WHERE id = ?').bind(hash, now(), userId).run();
  } else {
    userId = newUserId();
    try {
      await env.DB.prepare('INSERT INTO users (id, email, password_hash, created_at, adult_confirmed_at) VALUES (?, ?, ?, ?, ?)')
        .bind(userId, email, hash, now(), now())
        .run();
    } catch {
      return fail(409, 'try_again');
    }
  }
  const token = await issueToken(env, userId, 'verify');
  waitUntil(sendMail(env, { to: email, ...verifyMail(link(request, '/api/auth/verify?t=', token)) }, { kind: 'Bestätigung', userId }));
  return json({ ok: true, pending: 'verify' });
});
