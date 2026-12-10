// Account helpers shared by the auth endpoints.
import { type AppEnv, DAY, HttpError, now } from './app';
import { randomToken, sha256 } from './crypto';
import type { User } from './session';

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 200;

export function checkPassword(pw: unknown): string {
  if (typeof pw !== 'string' || pw.length < PASSWORD_MIN) throw new HttpError(400, 'password_too_short');
  if (pw.length > PASSWORD_MAX) throw new HttpError(400, 'password_too_long');
  return pw;
}

export const findByEmail = (env: AppEnv, email: string) =>
  env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<User>();

export const findById = (env: AppEnv, id: string) =>
  env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<User>();

export type TokenKind = 'verify' | 'reset';
export const TOKEN_TTL: Record<TokenKind, number> = { verify: DAY, reset: DAY / 24 };

/** Creates a single-use mail token (older open tokens of the same kind are dropped). */
export async function issueToken(env: AppEnv, userId: string, kind: TokenKind): Promise<string> {
  const token = randomToken();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM email_tokens WHERE user_id = ? AND kind = ? AND used_at IS NULL').bind(userId, kind),
    env.DB.prepare('INSERT INTO email_tokens (token_hash, user_id, kind, expires_at) VALUES (?, ?, ?, ?)').bind(
      await sha256(token),
      userId,
      kind,
      now() + TOKEN_TTL[kind],
    ),
  ]);
  return token;
}

/** Uses up a mail token. Returns the user id, or null if the token is unknown, used or expired. */
export async function consumeToken(env: AppEnv, token: string, kind: TokenKind): Promise<string | null> {
  if (!token || token.length > 100) return null;
  const t = now();
  const row = await env.DB.prepare(
    `UPDATE email_tokens SET used_at = ?1
     WHERE token_hash = ?2 AND kind = ?3 AND used_at IS NULL AND expires_at > ?1
     RETURNING user_id`,
  )
    .bind(t, await sha256(token), kind)
    .first<{ user_id: string }>();
  return row?.user_id ?? null;
}

export function link(req: Request, path: string, token: string): string {
  return `${new URL(req.url).origin}${path}${encodeURIComponent(token)}`;
}

export const newUserId = () => crypto.randomUUID();
