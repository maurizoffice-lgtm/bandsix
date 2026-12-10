// Login sessions: random token in an HttpOnly cookie, only its hash in the database.
// A session renews on use and ends after 60 days without use. At most 2 devices per account.
import { type AppEnv, DAY, HttpError, now } from './app';
import { randomToken, sha256 } from './crypto';
import { migrate } from './db';

export const COOKIE = '__Host-pv_sess';
export const SESSION_IDLE = 60 * DAY;
export const MAX_DEVICES = 2;
const TOUCH_EVERY = DAY;

export interface User {
  id: string;
  email: string;
  email_verified: number;
  password_hash: string | null;
  google_sub: string | null;
  created_at: number;
  last_login_at?: number | null;
  name?: string | null;
  news_opt_in?: number;
}

export function readCookie(req: Request, name: string): string | null {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

export function sessionCookie(token: string): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_IDLE / 1000}`;
}
export const clearSessionCookie = () => `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

/** Starts a session and signs out the oldest devices beyond the limit. Returns the Set-Cookie value. */
export async function createSession(env: AppEnv, userId: string, req: Request): Promise<string> {
  const token = randomToken();
  const t = now();
  const ua = (req.headers.get('user-agent') || '').slice(0, 200);
  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO sessions (id_hash, user_id, created_at, last_seen, expires_at, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
    ).bind(await sha256(token), userId, t, t, t + SESSION_IDLE, ua),
    env.DB.prepare(
      `DELETE FROM sessions WHERE user_id = ?1 AND id_hash NOT IN (
         SELECT id_hash FROM sessions WHERE user_id = ?1 ORDER BY last_seen DESC, created_at DESC LIMIT ?2)`,
    ).bind(userId, MAX_DEVICES),
    env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(t, userId),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(t),
  ]);
  return sessionCookie(token);
}

export interface Auth {
  user: User;
  idHash: string;
  /** Set-Cookie to send back when the session was renewed. */
  renew?: string;
}

/** Returns the signed-in user, or null. Renews the session at most once a day. */
export async function getAuth(env: AppEnv, req: Request): Promise<Auth | null> {
  const token = readCookie(req, COOKIE);
  if (!token || token.length > 100) return null;
  await migrate(env.DB);
  const idHash = await sha256(token);
  const row = await env.DB.prepare(
    `SELECT s.last_seen, s.expires_at, u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id_hash = ?`,
  )
    .bind(idHash)
    .first<User & { last_seen: number; expires_at: number }>();
  const t = now();
  if (!row || row.expires_at < t) return null;
  const { last_seen, expires_at: _e, ...user } = row;
  let renew: string | undefined;
  if (t - last_seen > TOUCH_EVERY) {
    await env.DB.prepare('UPDATE sessions SET last_seen = ?, expires_at = ? WHERE id_hash = ?')
      .bind(t, t + SESSION_IDLE, idHash)
      .run();
    renew = sessionCookie(token);
  }
  return { user, idHash, renew };
}

export async function requireAuth(env: AppEnv, req: Request): Promise<Auth> {
  const a = await getAuth(env, req);
  if (!a) throw new HttpError(401, 'not_signed_in');
  return a;
}

export function publicUser(u: User) {
  return {
    id: u.id,
    email: u.email,
    verified: !!u.email_verified,
    hasPassword: !!u.password_hash,
    google: !!u.google_sub,
    name: u.name || '',
    news: !!u.news_opt_in,
    createdAt: u.created_at,
  };
}
