// Site lock until launch: every request (pages, assets, API) passes through here.
// - SITE_PUBLIC = "true"  -> site is open to everyone (set this on launch day).
// - SITE_PASSWORD set     -> visitors enter that password once on a Prepvio page; a cookie keeps
//                            them in for 60 days (also accepted: HTTP Basic auth with that password).
// - neither set           -> "coming soon" page for everyone (fails closed).
// Variables are set in Cloudflare: Pages project -> Settings -> Variables and Secrets.

interface LockEnv {
  ADMIN_HOST?: string;
  SITE_PUBLIC?: string;
  SITE_PASSWORD?: string;
  DB?: D1Database;
}

type Ctx = { request: Request; env: LockEnv; next: () => Promise<Response> };

const NOINDEX = 'noindex, nofollow';
const GATE_PATH = '/__zugang';
const GATE_COOKIE = '__Host-pv_gate';
const GATE_DAYS = 60;

// Paths that must work without the password.
// /api/health only says which services are switched on (no data), so setup can be checked while locked.
// The e-mail confirmation link must work from any mail app (it confirms, then the gate page follows).
const OPEN_PATHS: string[] = ['/api/health', '/api/auth/verify'];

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

async function gateToken(password: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('prepvio-gate-v1'));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function cookie(req: Request, name: string): string | null {
  for (const part of (req.headers.get('cookie') || '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

/** Only same-site paths, so the gate can never send someone elsewhere. */
function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return '/';
  return raw;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function gatePage(next: string, msg: string, error = false): string {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Prepvio</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(60% 60% at 15% 10%,rgba(91,75,255,.55),transparent 70%),radial-gradient(50% 50% at 90% 20%,rgba(240,80,140,.35),transparent 70%),radial-gradient(60% 60% at 50% 110%,rgba(22,194,176,.35),transparent 70%),#1d2040;color:#fff;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{width:min(420px,100%);background:#fff;color:#0e1024;border-radius:24px;padding:32px 28px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}
.logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:26px;letter-spacing:-.04em;margin-bottom:18px}
.mk{display:inline-flex;align-items:flex-end;gap:3px;height:26px}.mk i{display:block;width:4.5px;border-radius:2px;background:#5b4bff}
.mk i:nth-child(1){height:30%}.mk i:nth-child(2){height:42%}.mk i:nth-child(3){height:56%}.mk i:nth-child(4){height:70%}.mk i:nth-child(5){height:85%}.mk i:nth-child(6){height:100%;background:#ff6a3d}
h1{font-size:22px;margin:0 0 6px;letter-spacing:-.02em}p{margin:0 0 18px;color:#555a7c}
.msg{padding:10px 12px;border-radius:12px;background:${error ? '#fdeaea' : '#e3f6ee'};color:${error ? '#b42323' : '#0f6b4a'};font-weight:600}
label{display:block;font-weight:600;font-size:14px;margin-bottom:6px}
input{width:100%;height:50px;border:1px solid #d9d7ee;border-radius:14px;padding:0 14px;font:inherit;font-size:16px}
input:focus{outline:2px solid #5b4bff;border-color:transparent}
button{margin-top:14px;width:100%;height:50px;border:0;border-radius:14px;background:linear-gradient(100deg,#6b5bff,#ff7a59);color:#fff;font:inherit;font-weight:700;cursor:pointer}
</style></head><body><main>
<div class="logo"><span class="mk"><i></i><i></i><i></i><i></i><i></i><i></i></span>prepvio</div>
<h1>Noch nicht öffentlich</h1>
${msg ? `<p class="msg">${esc(msg)}</p>` : ''}
<p>Prepvio startet bald. Gib das Zugangspasswort ein, das du von uns bekommen hast. Dieses Gerät merkt es sich für ${GATE_DAYS} Tage.</p>
<form method="post" action="${GATE_PATH}"><input type="hidden" name="next" value="${esc(next)}">
<label for="pw">Zugangspasswort</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Weiter</button></form>
</main></body></html>`;
}

const html = (body: string, status: number, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': NOINDEX, 'cache-control': 'no-store', ...extra } });

/** Notice on the gate page for links that arrive from a mail. */
function noticeFor(next: string): string {
  const q = new URL(next, 'https://x').searchParams;
  if (q.get('konto') === 'bestaetigt') return 'Deine E-Mail ist bestätigt. Noch ein Schritt, dann bist du drin.';
  if (q.get('reset')) return 'Gleich kannst du dein neues Passwort festlegen.';
  return '';
}

async function tooMany(env: LockEnv, request: Request): Promise<boolean> {
  if (!env.DB) return false;
  try {
    const { limit } = await import('./_lib/limits');
    await limit(env.DB, 'gate:' + (request.headers.get('cf-connecting-ip') || 'x'), 20, 3_600_000);
    return false;
  } catch (e) {
    return (e as { status?: number }).status === 429;
  }
}

const isAdminPath = (p: string) => p === '/admin' || p === '/admin.html' || p.startsWith('/api/admin/');
// Static files the back office page needs on its own host.
const isAsset = (p: string) => p.startsWith('/assets/') || /^\/favicon[^/]*$/.test(p);

/** The back office lives only on ADMIN_HOST, which Cloudflare Access protects; elsewhere it does not exist. */
async function routeAdmin(ctx: Ctx, url: URL): Promise<Response | null> {
  const host = (ctx.env.ADMIN_HOST || 'admin.prepvio.de').toLowerCase();
  const path = url.pathname;
  if (url.hostname.toLowerCase() !== host) return isAdminPath(path) ? html('Not found', 404) : null;
  if (path === '/') return new Response(null, { status: 302, headers: { location: '/admin', 'cache-control': 'no-store' } });
  if (!isAdminPath(path) && !isAsset(path)) return html('Not found', 404);
  const res = await ctx.next();
  const out = new Response(res.body, res);
  out.headers.set('x-robots-tag', NOINDEX);
  out.headers.set('cache-control', 'no-store');
  return out;
}

export const onRequest = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx;
  const url = new URL(request.url);
  const admin = await routeAdmin(ctx, url);
  if (admin) return admin;
  if (env.SITE_PUBLIC === 'true') return ctx.next();

  const path = url.pathname;
  if (OPEN_PATHS.some((p) => path === p || path.startsWith(p + '/'))) return ctx.next();

  if (!env.SITE_PASSWORD) return html(SOON_HTML, 503);

  const token = await gateToken(env.SITE_PASSWORD);

  if (path === GATE_PATH && request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const next = safeNext(String(form?.get('next') ?? '/'));
    if (await tooMany(env, request)) return html(gatePage(next, 'Zu viele Versuche. Bitte warte eine Stunde.', true), 429);
    const pw = String(form?.get('password') ?? '');
    if (!safeEqual(pw, env.SITE_PASSWORD)) return html(gatePage(next, 'Das Passwort stimmt nicht.', true), 401);
    return new Response(null, {
      status: 303,
      headers: {
        location: next,
        'set-cookie': `${GATE_COOKIE}=${token}; Path=/; Max-Age=${GATE_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
        'cache-control': 'no-store',
      },
    });
  }

  const basic = passwordFrom(request);
  const inside = cookie(request, GATE_COOKIE) === token || (basic !== null && safeEqual(basic, env.SITE_PASSWORD));
  if (!inside) {
    if (path.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, code: 'locked' }), { status: 401, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
    const next = safeNext(path === GATE_PATH ? url.searchParams.get('next') : path + url.search);
    return html(gatePage(next, noticeFor(next)), 401);
  }

  const res = await ctx.next();
  const out = new Response(res.body, res);
  out.headers.set('x-robots-tag', NOINDEX);
  return out;
};
