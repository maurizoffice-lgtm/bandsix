// GET /api/entitlements  -> {toefl: Entitlement, ielts: Entitlement} for the signed-in person
import { handle, json, now } from '../_lib/app';
import { EXAMS, loadEntitlements, NONE } from '../_lib/passes';
import { getAuth } from '../_lib/session';

export const onRequestGet = handle(async ({ request, env }) => {
  const a = await getAuth(env, request);
  if (!a) return json({ ok: true, toefl: NONE, ielts: NONE, signedIn: false });
  const ent = await loadEntitlements(env.DB, a.user.id, now());
  return json({ ok: true, signedIn: true, ...Object.fromEntries(EXAMS.map((e) => [e, ent[e]])) });
});
