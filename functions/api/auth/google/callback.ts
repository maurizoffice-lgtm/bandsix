// GET /api/auth/google/callback?code=..&state=..
// Exchanges the code with Google, then signs in (or creates / links) the account for that Google address.
import { type AppEnv, handle, now } from '../../../_lib/app';
import { findByEmail, newUserId } from '../../../_lib/accounts';
import { fromB64url, safeEqual } from '../../../_lib/crypto';
import { createSession, readCookie } from '../../../_lib/session';
import { OAUTH_COOKIE } from './start';

interface IdClaims {
  iss?: string;
  aud?: string;
  sub?: string;
  email?: string;
  email_verified?: boolean;
  exp?: number;
}

export function decodeIdToken(idToken: string): IdClaims | null {
  const part = idToken.split('.')[1];
  if (!part) return null;
  try {
    return JSON.parse(new TextDecoder().decode(fromB64url(part))) as IdClaims;
  } catch {
    return null;
  }
}

/** Checks the claims of the ID token Google returned to us directly (server to server, over TLS). */
export function validClaims(c: IdClaims | null, clientId: string, t = now()): c is Required<IdClaims> {
  return !!(
    c &&
    (c.iss === 'https://accounts.google.com' || c.iss === 'accounts.google.com') &&
    c.aud === clientId &&
    typeof c.sub === 'string' &&
    typeof c.email === 'string' &&
    c.email_verified === true &&
    typeof c.exp === 'number' &&
    c.exp * 1000 > t
  );
}

/** Finds or creates the account for a Google identity. A new account needs the 18+ confirmation (null = refused). */
export async function userForGoogle(env: AppEnv, sub: string, rawEmail: string, adult = false): Promise<string | null> {
  const email = rawEmail.trim().toLowerCase();
  const bySub = await env.DB.prepare('SELECT id FROM users WHERE google_sub = ?').bind(sub).first<{ id: string }>();
  if (bySub) return bySub.id;
  const byMail = await findByEmail(env, email);
  if (byMail) {
    // Link. If the address was never confirmed, a password set by someone else must not survive.
    await env.DB.prepare(
      `UPDATE users SET google_sub = ?, email_verified = 1,
         password_hash = CASE WHEN email_verified = 1 THEN password_hash ELSE NULL END
       WHERE id = ?`,
    )
      .bind(sub, byMail.id)
      .run();
    return byMail.id;
  }
  if (!adult) return null;
  const id = newUserId();
  await env.DB.prepare('INSERT INTO users (id, email, email_verified, google_sub, created_at, adult_confirmed_at) VALUES (?, ?, 1, ?, ?, ?)')
    .bind(id, email, sub, now(), now())
    .run();
  return id;
}

export const onRequestGet = handle(async ({ request, env }) => {
  const url = new URL(request.url);
  const back = (q: string, cookie?: string) => {
    const h = new Headers({ location: `${url.origin}/?konto=${q}` });
    h.append('set-cookie', `${OAUTH_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    if (cookie) h.append('set-cookie', cookie);
    return new Response(null, { status: 302, headers: h });
  };
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return back('google-aus');
  const [state, verifier, adult] = (readCookie(request, OAUTH_COOKIE) || '').split('.');
  const code = url.searchParams.get('code') || '';
  if (!state || !verifier || !code || !safeEqual(state, url.searchParams.get('state') || '')) return back('google-fehler');

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${url.origin}/api/auth/google/callback`,
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  if (!r.ok) return back('google-fehler');
  const tok = (await r.json()) as { id_token?: string };
  const claims = decodeIdToken(tok.id_token || '');
  if (!validClaims(claims, env.GOOGLE_CLIENT_ID)) return back('google-fehler');
  const userId = await userForGoogle(env, claims.sub, claims.email, adult === '1');
  if (!userId) return back('alter');
  return back('angemeldet', await createSession(env, userId, request));
});
