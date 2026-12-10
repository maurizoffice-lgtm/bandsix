// GET /api/entitlements  -> {toefl: Entitlement, ielts: Entitlement} for the signed-in person
import { handle, json, now } from '../_lib/app';
import { EXAMS, loadEntitlements, NONE } from '../_lib/passes';
import { getAuth } from '../_lib/session';
import { aiAllowance } from './ai';

export const onRequestGet = handle(async ({ request, env }) => {
  const a = await getAuth(env, request);
  if (!a) return json({ ok: true, toefl: NONE, ielts: NONE, signedIn: false });
  const t = now();
  const ent = await loadEntitlements(env.DB, a.user.id, t);
  const out = await Promise.all(EXAMS.map(async (e) => {
    const ai = await aiAllowance(env, a.user.id, e, ent[e], t);
    return [e, { ...ent[e], aiLeft: ai.train }] as const;
  }));
  return json({ ok: true, signedIn: true, ...Object.fromEntries(out) });
});
