// GET /api/auth/verify?t=TOKEN  (link from the confirmation mail)
// Confirms the address, signs the person in and returns to the site.
import { handle } from '../../_lib/app';
import { consumeToken } from '../../_lib/accounts';
import { createSession } from '../../_lib/session';

export const onRequestGet = handle(async ({ request, env }) => {
  const url = new URL(request.url);
  const userId = await consumeToken(env, url.searchParams.get('t') || '', 'verify');
  const to = (q: string) => `${url.origin}/?konto=${q}`;
  if (!userId) return Response.redirect(to('link-ungueltig'), 302);
  await env.DB.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').bind(userId).run();
  const cookie = await createSession(env, userId, request);
  return new Response(null, { status: 302, headers: { location: to('bestaetigt'), 'set-cookie': cookie } });
});
