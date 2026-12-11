import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeD1 } from './helpers/d1';
import { resetMigrationState, migrate } from '../functions/_lib/db';
import { onRequestPost as register } from '../functions/api/auth/register';
import { onRequestGet as verify } from '../functions/api/auth/verify';
import { onRequestPost as voucher } from '../functions/api/voucher';
import { onRequestPost as sync } from '../functions/api/sync';
import { onRequestGet as adminOverview, practiceSummary } from '../functions/api/admin/overview';
import { resetAccessCache } from '../functions/_lib/admin';
import { onRequest as middleware } from '../functions/_middleware';

const TEAM = 'https://prepvio.cloudflareaccess.com';
const AUD = 'aud-tag-123';
let keys: CryptoKeyPair;
const b64 = (b: ArrayBuffer | Uint8Array) => Buffer.from(b instanceof Uint8Array ? b : new Uint8Array(b)).toString('base64url');
async function jwt(claims: Record<string, unknown>, kid = 'k1', pair = keys) {
  const h = b64(Buffer.from(JSON.stringify({ alg: 'RS256', kid, typ: 'JWT' })));
  const p = b64(Buffer.from(JSON.stringify(claims)));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64(sig)}`;
}
const good = () => ({ aud: [AUD], iss: TEAM, email: 'Chef@Example.com', exp: Math.floor(Date.now() / 1000) + 3600 });
function adminCtx(token?: string) {
  const c = ctx('/api/admin/overview');
  const h = new Headers(c.request.headers);
  if (token) h.set('cf-access-jwt-assertion', token);
  return { ...c, request: new Request(c.request.url, { headers: h }) };
}

const ORIGIN = 'https://prepvio.de';
let env: any;
let mails: string[];

function ctx(path: string, body?: unknown, cookie?: string) {
  const headers = new Headers({ 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4', origin: ORIGIN, 'user-agent': 'test' });
  if (cookie) headers.set('cookie', cookie);
  const request = new Request(ORIGIN + path, { method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined });
  const pending: Promise<unknown>[] = [];
  return { request, env, params: {}, waitUntil: (p: Promise<unknown>) => pending.push(p), next: async () => new Response('next'), pending };
}
async function call(fn: any, c: ReturnType<typeof ctx>) {
  const r: Response = await fn(c);
  await Promise.all(c.pending);
  return r;
}
const cookieOf = (r: Response) => (r.headers.get('set-cookie') || '').split(';')[0];
async function signUp(email: string) {
  await call(register, ctx('/api/auth/register', { email, password: 'correct horse battery', adult: true }));
  const token = decodeURIComponent(mails[mails.length - 1].match(/verify\?t=(\S+)/)![1]);
  return cookieOf(await call(verify, ctx('/api/auth/verify?t=' + encodeURIComponent(token))));
}

beforeEach(async () => {
  resetMigrationState();
  env = { DB: makeD1(), RESEND_API_KEY: 'test', VOUCHERS: 'LEO10=toefl:basis:20', ACCESS_TEAM_DOMAIN: 'prepvio.cloudflareaccess.com', ACCESS_AUD: AUD };
  await migrate(env.DB);
  mails = [];
  resetAccessCache();
  keys ||= (await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const pub = await crypto.subtle.exportKey('jwk', keys.publicKey);
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (String(url) === TEAM + '/cdn-cgi/access/certs') return new Response(JSON.stringify({ keys: [{ ...pub, kid: 'k1' }] }));
    if (String(url).includes('resend.com')) { mails.push(JSON.parse(String(init.body)).text); return new Response('{}'); }
    throw new Error('unexpected fetch ' + url);
  });
});

describe('back office', () => {
  it('needs a valid Cloudflare Access token', async () => {
    const c = await signUp('kunde@example.com');
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, c))).status).toBe(403);
    const code = async (t?: string) => ((await (await call(adminOverview, adminCtx(t))).json()) as any).code;
    expect(await code()).toBe('access_missing');
    expect(await code('a.b.c')).toBe('access_invalid');
    expect(await code(await jwt({ ...good(), aud: ['other'] }))).toBe('access_invalid');
    expect(await code(await jwt({ ...good(), iss: 'https://evil.cloudflareaccess.com' }))).toBe('access_invalid');
    expect(await code(await jwt({ ...good(), exp: Math.floor(Date.now() / 1000) - 10 }))).toBe('access_invalid');
    const other = (await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
    expect(await code(await jwt(good(), 'k1', other))).toBe('access_invalid');
    env.ACCESS_AUD = '';
    expect(await code(await jwt(good()))).toBe('access_not_configured');
  });

  it('shows customers, codes, practice and sent mails', async () => {
    const c = await signUp('kunde@example.com');
    await call(voucher, ctx('/api/voucher', { code: 'leo10' }, c));
    const done = JSON.stringify({ 'cw:1': {}, 'daily:2': {} });
    const hist = JSON.stringify([{ overall: 4.5 }]);
    const s = await call(sync, ctx('/api/sync', { set: { 'toefl.done': done, 'toefl.history': hist } }, c));
    expect(s.status).toBe(200);
    await signUp('chef@example.com');
    const r = await call(adminOverview, adminCtx(await jwt(good())));
    expect(r.status).toBe(200);
    const d = (await r.json()) as any;
    expect(d.admin).toBe('chef@example.com');
    expect(d.totals).toMatchObject({ users: 2, verified: 2, vouchers: 1, purchases: 0 });
    const k = d.users.find((u: any) => u.email === 'kunde@example.com');
    expect(k.purchases[0]).toMatchObject({ exam: 'toefl', product: 'basis', source: 'voucher', code: 'LEO10' });
    expect(k.practice.toefl).toEqual({ tasks: 2, mocks: 1, lastBand: 4.5 });
    expect(k.mails).toBe(1);
    expect(d.codes.LEO10).toMatchObject({ uses: 1, exam: 'toefl', product: 'basis' });
    expect(d.mails.some((m: any) => m.email === 'kunde@example.com' && m.kind === 'Bestätigung' && m.ok)).toBe(true);
  });

  it('exists only on the admin host', async () => {
    const run = async (url: string) => {
      const request = new Request(url);
      return middleware({ request, env: { SITE_PUBLIC: 'true' }, next: async () => new Response('page') } as any);
    };
    expect((await run('https://prepvio.de/admin')).status).toBe(404);
    expect((await run('https://prepvio.pages.dev/api/admin/overview')).status).toBe(404);
    expect(await (await run('https://prepvio.de/')).text()).toBe('page');
    expect((await run('https://admin.prepvio.de/')).headers.get('location')).toBe('/admin');
    expect(await (await run('https://admin.prepvio.de/admin')).text()).toBe('page');
    expect(await (await run('https://admin.prepvio.de/assets/x.js')).text()).toBe('page');
    expect((await run('https://admin.prepvio.de/konto')).status).toBe(404);
    expect((await run('https://admin.prepvio.de/api/sync')).status).toBe(404);
  });

  it('summarises practice without reading answers', () => {
    expect(practiceSummary([{ k: 'ielts.done', v: '{"a":1}' }, { k: 'ielts.history', v: 'broken' }, { k: 'other.done', v: '{}' }]))
      .toEqual({ ielts: { tasks: 1, mocks: 0, lastBand: null } });
  });
});

