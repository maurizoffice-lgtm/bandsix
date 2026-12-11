// Back office access goes through Cloudflare Access (Zero Trust), not through Prepvio accounts.
// - The back office only answers on ADMIN_HOST (default admin.prepvio.de); _middleware.ts hides it elsewhere.
// - Cloudflare Access sits in front of that host: it runs the login (with its own second factor)
//   and only then passes the request on, with a signed JWT in the Cf-Access-Jwt-Assertion header.
// - Every admin API call checks that JWT here: signature (team keys), audience (ACCESS_AUD),
//   issuer (ACCESS_TEAM_DOMAIN) and expiry. Without both settings the back office stays closed.
import { type AppEnv, HttpError } from './app';
import { fromB64url } from './crypto';

export const DEFAULT_ADMIN_HOST = 'admin.prepvio.de';

export function teamUrl(env: AppEnv): string | null {
  const d = (env.ACCESS_TEAM_DOMAIN || '').trim().replace(/\/+$/, '');
  if (!d) return null;
  return /^https?:\/\//.test(d) ? d : `https://${d}`;
}

export const accessConfigured = (env: AppEnv) => !!(teamUrl(env) && (env.ACCESS_AUD || '').trim());

interface Jwk { kid: string; kty: string; n: string; e: string; alg?: string }
let certCache: { url: string; at: number; keys: Jwk[] } | null = null;

async function teamKeys(url: string, force = false): Promise<Jwk[]> {
  if (!force && certCache && certCache.url === url && Date.now() - certCache.at < 3_600_000) return certCache.keys;
  const r = await fetch(`${url}/cdn-cgi/access/certs`);
  if (!r.ok) throw new HttpError(503, 'access_certs_unavailable');
  const keys = ((await r.json()) as { keys?: Jwk[] }).keys || [];
  certCache = { url, at: Date.now(), keys };
  return keys;
}

export function resetAccessCache() { certCache = null; }

const dec = (s: string) => JSON.parse(new TextDecoder().decode(fromB64url(s)));

/** Verifies the Cloudflare Access token and returns the signed-in e-mail. */
export async function requireAdmin(env: AppEnv, request: Request): Promise<{ email: string }> {
  const url = teamUrl(env);
  const aud = (env.ACCESS_AUD || '').trim();
  if (!url || !aud) throw new HttpError(403, 'access_not_configured');
  const token = request.headers.get('cf-access-jwt-assertion') || '';
  const parts = token.split('.');
  if (parts.length !== 3) throw new HttpError(403, 'access_missing');
  let header: { kid?: string; alg?: string }, claims: { aud?: string | string[]; iss?: string; exp?: number; nbf?: number; email?: string };
  try { header = dec(parts[0]); claims = dec(parts[1]); } catch { throw new HttpError(403, 'access_invalid'); }
  if (header.alg !== 'RS256') throw new HttpError(403, 'access_invalid');
  let jwk = (await teamKeys(url)).find((k) => k.kid === header.kid);
  if (!jwk) jwk = (await teamKeys(url, true)).find((k) => k.kid === header.kid); // keys rotate
  if (!jwk) throw new HttpError(403, 'access_invalid');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, fromB64url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!ok) throw new HttpError(403, 'access_invalid');
  const now = Math.floor(Date.now() / 1000);
  const auds = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!auds.includes(aud) || claims.iss !== url || !claims.exp || claims.exp < now || (claims.nbf && claims.nbf > now + 60)) throw new HttpError(403, 'access_invalid');
  if (!claims.email) throw new HttpError(403, 'access_invalid');
  return { email: String(claims.email).toLowerCase() };
}

