// Shared types and HTTP helpers for the Pages Functions.

export interface AppEnv {
  /** D1 database (Pages project -> Settings -> Bindings -> D1, variable name DB). */
  DB: D1Database;
  /** Resend API key for account mails. Without it mails are only logged. */
  RESEND_API_KEY?: string;
  /** Sender, default "Prepvio <noreply@prepvio.de>". */
  MAIL_FROM?: string;
  /** Google sign-in (Google Cloud Console -> OAuth client, type "Web application"). */
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  /** Voucher codes, see functions/api/voucher.ts. */
  VOUCHERS?: string;
  /** Anthropic API key for AI feedback (secret). Without it /api/ai answers not_configured. */
  ANTHROPIC_API_KEY?: string;
  /** Optional model override, default claude-sonnet-5-5. */
  AI_MODEL?: string;
  /** Back office (admin.prepvio.de behind Cloudflare Access): team domain, e.g. prepvio.cloudflareaccess.com. */
  ACCESS_TEAM_DOMAIN?: string;
  /** Back office: "Application Audience (AUD) Tag" of the Access application. */
  ACCESS_AUD?: string;
  /** Host that serves the back office, default admin.prepvio.de. */
  ADMIN_HOST?: string;
}

export interface Ctx<E = AppEnv> {
  request: Request;
  env: E;
  params: Record<string, string | string[]>;
  waitUntil(p: Promise<unknown>): void;
  next(): Promise<Response>;
}

export class HttpError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  const h = new Headers(headers);
  h.set('content-type', 'application/json; charset=utf-8');
  h.set('cache-control', 'no-store');
  return new Response(JSON.stringify(data), { status, headers: h });
}

export const fail = (status: number, code: string) => json({ ok: false, code }, status);

/** Wraps a handler: maps HttpError to JSON, hides other errors. */
export function handle<E = AppEnv>(fn: (ctx: Ctx<E>) => Promise<Response>) {
  return async (ctx: Ctx<E>): Promise<Response> => {
    try {
      return await fn(ctx);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.status, e.code);
      console.error('unhandled', e);
      return fail(500, 'server_error');
    }
  };
}

/** Rejects cross-site writes: the Origin header of a POST must be this site. */
export function assertSameOrigin(req: Request): void {
  const origin = req.headers.get('origin');
  if (!origin || origin !== new URL(req.url).origin) throw new HttpError(403, 'bad_origin');
}

/** Reads a JSON body with a size cap (bytes). */
export async function readJson<T = Record<string, unknown>>(req: Request, maxBytes = 16_384): Promise<T> {
  const len = Number(req.headers.get('content-length') || '0');
  if (len > maxBytes) throw new HttpError(413, 'too_large');
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, 'too_large');
  try {
    const v = JSON.parse(text);
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('shape');
    return v as T;
  } catch {
    throw new HttpError(400, 'bad_json');
  }
}

export const str = (v: unknown, max = 320): string => (typeof v === 'string' ? v.slice(0, max) : '');

export function normEmail(v: unknown): string {
  const e = str(v, 320).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : '';
}

export function clientIp(req: Request): string {
  return req.headers.get('cf-connecting-ip') || '0.0.0.0';
}

export const now = () => Date.now();
export const DAY = 86_400_000;
