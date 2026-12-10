// GET /api/mocks?exam=toefl|ielts  -> the mock test items this person's pass or packs open
// Mock tests are sold, so their content exists only here (bundled into the server code at build time).
import { handle, HttpError, json, now } from '../_lib/app';
import { limit } from '../_lib/limits';
import { type Exam, loadEntitlements } from '../_lib/passes';
import { requireAuth } from '../_lib/session';
import toefl from '../_content/toefl.json';
import ielts from '../_content/ielts.json';

type Content = { order: string[]; mocks: Record<string, Record<string, unknown[]>> };
const CONTENT: Record<Exam, Content> = { toefl: toefl as Content, ielts: ielts as Content };

/** Items of the open mock tests (indices in the fixed order), merged by task type. */
export function mockItems(c: Content, open: number[]) {
  const ids = open.map((i) => c.order[i]).filter(Boolean);
  const items: Record<string, unknown[]> = {};
  for (const id of ids) for (const [t, list] of Object.entries(c.mocks[id] || {})) (items[t] ||= []).push(...list);
  return { ids, items };
}

export const onRequestGet = handle(async ({ request, env }) => {
  const exam = new URL(request.url).searchParams.get('exam');
  if (exam !== 'toefl' && exam !== 'ielts') throw new HttpError(400, 'bad_exam');
  const { user } = await requireAuth(env, request);
  await limit(env.DB, `mocks:${user.id}`, 60, 3_600_000);
  const ent = (await loadEntitlements(env.DB, user.id, now()))[exam];
  if (!ent.open.length) return json({ ok: true, ids: [], items: {} });
  return json({ ok: true, ...mockItems(CONTENT[exam], ent.open) });
});
