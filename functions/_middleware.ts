// Site lock until launch: every request (pages, assets, API) passes through here.
// - SITE_PUBLIC = "true"  -> site is open to everyone (set this on launch day).
// - SITE_PASSWORD set     -> visitors must log in with that password (any user name).
// - neither set           -> "coming soon" page for everyone (fails closed).
// Variables are set in Cloudflare: Pages project -> Settings -> Variables and Secrets.

interface LockEnv {
  SITE_PUBLIC?: string;
  SITE_PASSWORD?: string;
}

type Ctx = { request: Request; env: LockEnv; next: () => Promise<Response> };

const NOINDEX = 'noindex, nofollow';

// Paths that must work without the password (payment webhooks etc. come here later).
// /api/health only says which services are switched on (no data), so setup can be checked while locked.
const OPEN_PATHS: string[] = ['/api/health'];

function safeEqual(a: string, b: string): boolean {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

function passwordFrom(req: Request): string | null {
  const h = req.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return null;
  try {
    const raw = atob(h.slice(6));
    const i = raw.indexOf(':');
    return i < 0 ? null : raw.slice(i + 1);
  } catch {
    return null;
  }
}

const SOON_HTML = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Prepvio</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1020;color:#eef1f8;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px}h1{font-size:2rem;margin:0 0 .5rem}p{opacity:.75;margin:0}</style></head>
<body><main><h1>Prepvio</h1><p>Hier entsteht gerade etwas. Bald geht es los.</p></main></body></html>`;

export const onRequest = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx;
  if (env.SITE_PUBLIC === 'true') return ctx.next();

  const path = new URL(request.url).pathname;
  if (OPEN_PATHS.some((p) => path === p || path.startsWith(p + '/'))) return ctx.next();

  if (!env.SITE_PASSWORD) {
    return new Response(SOON_HTML, {
      status: 503,
      headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': NOINDEX, 'cache-control': 'no-store' },
    });
  }

  const given = passwordFrom(request);
  if (given === null || !safeEqual(given, env.SITE_PASSWORD)) {
    return new Response('Login erforderlich.', {
      status: 401,
      headers: {
        'www-authenticate': 'Basic realm="Prepvio", charset="UTF-8"',
        'x-robots-tag': NOINDEX,
        'cache-control': 'no-store',
      },
    });
  }

  const res = await ctx.next();
  const out = new Response(res.body, res);
  out.headers.set('x-robots-tag', NOINDEX);
  return out;
};
