// Back office access: only signed-in, confirmed accounts whose address is listed in ADMIN_EMAILS.
import { type AppEnv, HttpError } from './app';
import { requireAuth } from './session';

export function adminList(env: AppEnv): string[] {
  return (env.ADMIN_EMAILS || '').split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
}

export async function requireAdmin(env: AppEnv, request: Request) {
  const auth = await requireAuth(env, request);
  const list = adminList(env);
  if (!list.length || !auth.user.email_verified || !list.includes(auth.user.email.toLowerCase())) throw new HttpError(403, 'not_admin');
  return auth;
}
