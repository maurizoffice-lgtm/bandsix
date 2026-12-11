// Back office access needs two things:
// 1. a signed-in, confirmed account whose address is listed in ADMIN_EMAILS, and
// 2. the separate back-office password (secret ADMIN_KEY), entered once per session.
// Entering it sets a short-lived cookie bound to the current login session. Without ADMIN_KEY
// (or with one shorter than 16 characters) the back office stays closed for everyone.
import { type AppEnv, HttpError, now } from './app';
import { b64url, safeEqual, sha256 } from './crypto';
import { readCookie, requireAuth, type Auth } from './session';

export const ADMIN_COOKIE = '__Host-pv_adm';
export const ADMIN_TTL = 8 * 60 * 60 * 1000;
const MIN_KEY = 16;

export function adminList(env: AppEnv): string[] {
  // Tolerant: quotes, <angle brackets>, "mailto:" and any separators are ignored.
  return (env.ADMIN_EMAILS || '').toLowerCase().match(/[^\s,;"'<>:]+@[^\s,;"'<>]+/g) || [];
}

export const adminKeyOk = (env: AppEnv) => typeof env.ADMIN_KEY === 'string' && env.ADMIN_KEY.trim().length >= MIN_KEY;

/** Step 1 only: the account is on the admin list and the back office is switched on. */
export async function requireAdminAccount(env: AppEnv, request: Request): Promise<Auth> {
  const auth = await requireAuth(env, request);
  const list = adminList(env);
  // Distinct codes so the owner sees what is missing. Accounts not on the list learn nothing about the setup.
  if (!list.length) throw new HttpError(403, 'admin_no_emails');
  if (!list.includes(auth.user.email.toLowerCase())) throw new HttpError(403, 'not_admin');
  if (!auth.user.email_verified) throw new HttpError(403, 'admin_unverified');
  if (!adminKeyOk(env)) throw new HttpError(403, 'admin_no_key');
  return auth;
}

async function sign(env: AppEnv, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.ADMIN_KEY!), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))));
}

/** Cookie value: expiry.signature, where the signature covers the expiry and the login session. */
export async function adminCookie(env: AppEnv, auth: Auth, t = now()): Promise<string> {
  const exp = t + ADMIN_TTL;
  const value = `${exp}.${await sign(env, `${exp}|${auth.idHash}`)}`;
  return `${ADMIN_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${ADMIN_TTL / 1000}`;
}

export const clearAdminCookie = () => `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

/** Compares the entered password with ADMIN_KEY in constant time. */
export async function checkAdminKey(env: AppEnv, entered: string): Promise<boolean> {
  if (!adminKeyOk(env) || !entered) return false;
  return safeEqual(await sha256(entered), await sha256(env.ADMIN_KEY!));
}

/** Both steps: admin account plus a valid back-office cookie for this login session. */
export async function requireAdmin(env: AppEnv, request: Request): Promise<Auth> {
  const auth = await requireAdminAccount(env, request);
  const raw = readCookie(request, ADMIN_COOKIE) || '';
  const [expS, sig] = raw.split('.');
  const exp = Number(expS);
  if (!sig || !Number.isFinite(exp) || exp < now() || exp > now() + ADMIN_TTL) throw new HttpError(403, 'admin_locked');
  if (!safeEqual(sig, await sign(env, `${exp}|${auth.idHash}`))) throw new HttpError(403, 'admin_locked');
  return auth;
}
