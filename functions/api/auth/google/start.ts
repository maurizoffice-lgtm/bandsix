// GET /api/auth/google/start  -> redirect to Google's sign-in page (OAuth code flow with PKCE).
import { handle } from '../../../_lib/app';
import { b64url, randomToken } from '../../../_lib/crypto';

export const OAUTH_COOKIE = '__Host-pv_oauth';

export const onRequestGet = handle(async ({ request, env }) => {
  const origin = new URL(request.url).origin;
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return Response.redirect(`${origin}/?konto=google-aus`, 302);
  // adult=1: the person ticked "I am at least 18" (needed only when Google creates a new account).
  const adult = new URL(request.url).searchParams.get('adult') === '1' ? '1' : '0';
  const state = randomToken(24);
  const verifier = randomToken(48);
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: 'code',
    scope: 'openid email',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return new Response(null, {
    status: 302,
    headers: {
      location: `https://accounts.google.com/o/oauth2/v2/auth?${q}`,
      'set-cookie': `${OAUTH_COOKIE}=${state}.${verifier}.${adult}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
});
