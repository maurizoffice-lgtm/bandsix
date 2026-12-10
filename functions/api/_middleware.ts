// Runs before every /api route: makes sure the database exists and has the newest schema.
import { type Ctx, fail } from '../_lib/app';
import { migrate } from '../_lib/db';

export const onRequest = async (ctx: Ctx): Promise<Response> => {
  if (new URL(ctx.request.url).pathname === '/api/health') return ctx.next();
  if (!ctx.env.DB) return fail(503, 'not_configured');
  try {
    await migrate(ctx.env.DB);
  } catch (e) {
    console.error('migration failed', e);
    return fail(503, 'db_error');
  }
  return ctx.next();
};
