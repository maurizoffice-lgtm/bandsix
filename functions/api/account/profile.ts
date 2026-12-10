// POST /api/account/profile {name?, news?}  -> saves the display name and the news-mail choice
import { assertSameOrigin, handle, HttpError, json, readJson } from '../../_lib/app';
import { findById } from '../../_lib/accounts';
import { limit } from '../../_lib/limits';
import { publicUser, requireAuth } from '../../_lib/session';

export const onRequestPost = handle(async ({ request, env }) => {
  assertSameOrigin(request);
  const { user } = await requireAuth(env, request);
  await limit(env.DB, `profile:${user.id}`, 30, 3_600_000);
  const body = await readJson(request);
  if (body.name !== undefined) {
    if (typeof body.name !== 'string') throw new HttpError(400, 'bad_request');
    const name = body.name.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);
    await env.DB.prepare('UPDATE users SET name = ? WHERE id = ?').bind(name || null, user.id).run();
  }
  if (body.news !== undefined) {
    if (typeof body.news !== 'boolean') throw new HttpError(400, 'bad_request');
    await env.DB.prepare('UPDATE users SET news_opt_in = ? WHERE id = ?').bind(body.news ? 1 : 0, user.id).run();
  }
  const u = await findById(env, user.id);
  return json({ ok: true, user: u && publicUser(u) });
});
