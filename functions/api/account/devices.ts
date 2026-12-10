// POST /api/account/devices {id}  -> signs out one other device ("others" = all other devices)
import { assertSameOrigin, handle, HttpError, json, readJson, str } from '../../_lib/app';
import { requireAuth } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const { user, idHash } = await requireAuth(env, request);
  const id = str((await readJson(request)).id, 20);
  if (id === 'others') {
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND id_hash != ?').bind(user.id, idHash).run();
  } else {
    if (!/^[A-Za-z0-9_-]{16}$/.test(id)) throw new HttpError(400, 'bad_request');
    if (idHash.startsWith(id)) throw new HttpError(400, 'current_device');
    await env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND substr(id_hash, 1, 16) = ?').bind(user.id, id).run();
  }
  return json({ ok: true });
});
