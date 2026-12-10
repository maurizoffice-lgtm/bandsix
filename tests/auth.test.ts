import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeD1 } from './helpers/d1';
import { resetMigrationState, migrate } from '../functions/_lib/db';
import { onRequestPost as register } from '../functions/api/auth/register';
import { onRequestGet as verify } from '../functions/api/auth/verify';
import { onRequestPost as login } from '../functions/api/auth/login';
import { onRequestPost as logout } from '../functions/api/auth/logout';
import { onRequestPost as forgot } from '../functions/api/auth/forgot';
import { onRequestPost as reset } from '../functions/api/auth/reset';
import { onRequestGet as me } from '../functions/api/auth/me';
import { onRequestGet as syncGet, onRequestPost as syncPost } from '../functions/api/sync';
import { onRequestPost as del } from '../functions/api/account/delete';
import { userForGoogle, validClaims } from '../functions/api/auth/google/callback';
import { hashPassword, verifyPassword } from '../functions/_lib/crypto';
import { onRequestPost as voucher } from '../functions/api/voucher';
import { onRequestGet as mocks } from '../functions/api/mocks';
import { onRequestGet as entitlements } from '../functions/api/entitlements';

const ORIGIN = 'https://prepvio.de';
let env: any;
let mails: { to: string; text: string }[];

function ctx(path: string, opts: { method?: string; body?: unknown; cookie?: string; origin?: string | null } = {}) {
  const headers = new Headers({ 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' });
  if (opts.origin !== null) headers.set('origin', opts.origin ?? ORIGIN);
  if (opts.cookie) headers.set('cookie', opts.cookie);
  const request = new Request(ORIGIN + path, {
    method: opts.method || (opts.body ? 'POST' : 'GET'),
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const pending: Promise<unknown>[] = [];
  return { request, env, params: {}, waitUntil: (p: Promise<unknown>) => pending.push(p), next: async () => new Response('next'), pending };
}
async function call(fn: any, c: ReturnType<typeof ctx>) {
  const r: Response = await fn(c);
  await Promise.all(c.pending);
  return r;
}
const cookieOf = (r: Response) => (r.headers.get('set-cookie') || '').split(';')[0];
const lastLink = (re: RegExp) => {
  const m = mails[mails.length - 1].text.match(re);
  if (!m) throw new Error('no link in mail');
  return decodeURIComponent(m[1]);
};

async function signUp(email = 'anna@example.com', password = 'correct horse battery') {
  await call(register, ctx('/api/auth/register', { body: { email, password, adult: true } }));
  const token = lastLink(/verify\?t=(\S+)/);
  const r = await call(verify, ctx('/api/auth/verify?t=' + encodeURIComponent(token)));
  return cookieOf(r);
}

beforeEach(async () => {
  resetMigrationState();
  env = { DB: makeD1(), RESEND_API_KEY: 'test' };
  await migrate(env.DB);
  mails = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (String(url).includes('resend.com')) {
      const b = JSON.parse(String(init.body));
      mails.push({ to: b.to, text: b.text });
      return new Response('{}', { status: 200 });
    }
    throw new Error('unexpected fetch ' + url);
  });
});

describe('passwords', () => {
  it('hashes and verifies', async () => {
    const h = await hashPassword('secret password 1');
    expect(await verifyPassword('secret password 1', h)).toBe(true);
    expect(await verifyPassword('secret password 2', h)).toBe(false);
  });
});

describe('register, confirm, login', () => {
  it('needs a confirmed address before login works', async () => {
    const r = await call(register, ctx('/api/auth/register', { body: { email: 'Anna@Example.com', password: 'correct horse battery', adult: true } }));
    expect(r.status).toBe(200);
    expect(mails[0].to).toBe('anna@example.com');
    const l1 = await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'correct horse battery', adult: true } }));
    expect(l1.status).toBe(403);
    expect(((await l1.json()) as any).code).toBe('unverified');

    const token = lastLink(/verify\?t=(\S+)/);
    const v = await call(verify, ctx('/api/auth/verify?t=' + encodeURIComponent(token)));
    expect(v.status).toBe(302);
    expect(v.headers.get('location')).toContain('konto=bestaetigt');
    const again = await call(verify, ctx('/api/auth/verify?t=' + encodeURIComponent(token)));
    expect(again.headers.get('location')).toContain('link-ungueltig');

    const l2 = await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'correct horse battery', adult: true } }));
    expect(l2.status).toBe(200);
    const cookie = cookieOf(l2);
    expect(cookie).toMatch(/^__Host-pv_sess=/);
    expect(l2.headers.get('set-cookie')).toContain('HttpOnly');
    const m = (await (await call(me, ctx('/api/auth/me', { cookie }))).json()) as any;
    expect(m.user.email).toBe('anna@example.com');
  });

  it('rejects short passwords, wrong passwords and foreign origins', async () => {
    expect((await call(register, ctx('/api/auth/register', { body: { email: 'a@b.de', password: 'short', adult: true } }))).status).toBe(400);
    await signUp();
    expect((await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'wrong password!!' } }))).status).toBe(401);
    expect((await call(login, ctx('/api/auth/login', { body: { email: 'x@example.com', password: 'wrong password!!' } }))).status).toBe(401);
    expect((await call(login, ctx('/api/auth/login', { origin: 'https://evil.example', body: { email: 'anna@example.com', password: 'correct horse battery' } }))).status).toBe(403);
  });

  it('does not reveal taken addresses and does not overwrite a confirmed password', async () => {
    await signUp();
    const r = await call(register, ctx('/api/auth/register', { body: { email: 'anna@example.com', password: 'attacker password', adult: true } }));
    expect(r.status).toBe(200);
    expect(mails[mails.length - 1].text).toContain('reset=');
    expect((await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'attacker password', adult: true } }))).status).toBe(401);
  });

  it('rate-limits login attempts per address', async () => {
    await signUp();
    let last = 0;
    for (let i = 0; i < 11; i++) last = (await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'wrong password!!' } }))).status;
    expect(last).toBe(429);
  });
});

describe('sessions', () => {
  it('keeps at most two devices signed in', async () => {
    await signUp();
    const cookies: string[] = [];
    for (let i = 0; i < 3; i++) {
      cookies.push(cookieOf(await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'correct horse battery' } }))));
    }
    const who = async (c: string) => ((await (await call(me, ctx('/api/auth/me', { cookie: c }))).json()) as any).user;
    expect(await who(cookies[2])).not.toBeNull();
    expect(await who(cookies[1])).not.toBeNull();
    // the verify session plus the first login are gone
    expect(await who(cookies[0])).toBeNull();
  });

  it('logout ends the session', async () => {
    const c = await signUp();
    await call(logout, ctx('/api/auth/logout', { body: {}, cookie: c }));
    expect(((await (await call(me, ctx('/api/auth/me', { cookie: c }))).json()) as any).user).toBeNull();
  });
});

describe('password reset', () => {
  it('sets a new password once and signs out other devices', async () => {
    const old = await signUp();
    await call(forgot, ctx('/api/auth/forgot', { body: { email: 'anna@example.com' } }));
    const token = lastLink(/reset=(\S+)/);
    const r = await call(reset, ctx('/api/auth/reset', { body: { token, password: 'a brand new password' } }));
    expect(r.status).toBe(200);
    expect((await call(reset, ctx('/api/auth/reset', { body: { token, password: 'another new password' } }))).status).toBe(400);
    expect(((await (await call(me, ctx('/api/auth/me', { cookie: old }))).json()) as any).user).toBeNull();
    expect((await call(login, ctx('/api/auth/login', { body: { email: 'anna@example.com', password: 'a brand new password' } }))).status).toBe(200);
  });

  it('answers the same for unknown addresses', async () => {
    const r = await call(forgot, ctx('/api/auth/forgot', { body: { email: 'nobody@example.com' } }));
    expect(r.status).toBe(200);
    expect(mails.length).toBe(0);
  });
});

describe('google sign-in', () => {
  it('validates claims', () => {
    const ok = { iss: 'https://accounts.google.com', aud: 'cid', sub: '1', email: 'a@b.de', email_verified: true, exp: Date.now() / 1000 + 60 };
    expect(validClaims(ok, 'cid')).toBe(true);
    expect(validClaims({ ...ok, aud: 'other' }, 'cid')).toBe(false);
    expect(validClaims({ ...ok, email_verified: false }, 'cid')).toBe(false);
    expect(validClaims({ ...ok, exp: 1 }, 'cid')).toBe(false);
  });

  it('links to an existing account and drops a password nobody confirmed', async () => {
    await call(register, ctx('/api/auth/register', { body: { email: 'bob@example.com', password: 'someone elses pw', adult: true } }));
    const id = await userForGoogle(env, 'g-123', 'Bob@example.com');
    const u = env.DB.raw.prepare('SELECT * FROM users WHERE id = ?').get(id);
    expect(u.google_sub).toBe('g-123');
    expect(u.email_verified).toBe(1);
    expect(u.password_hash).toBeNull();
    expect(await userForGoogle(env, 'g-123', 'bob@example.com')).toBe(id);
  });

  it('creates a new Google account only after the 18+ confirmation', async () => {
    expect(await userForGoogle(env, 'g-9', 'new@example.com')).toBeNull();
    const id = await userForGoogle(env, 'g-9', 'new@example.com', true);
    expect(env.DB.raw.prepare('SELECT adult_confirmed_at FROM users WHERE id = ?').get(id).adult_confirmed_at).toBeGreaterThan(0);
  });
});

describe('18+ confirmation', () => {
  it('refuses a registration without the box ticked', async () => {
    const r = await call(register, ctx('/api/auth/register', { body: { email: 'kid@example.com', password: 'correct horse battery' } }));
    expect(r.status).toBe(400);
    expect(((await r.json()) as any).code).toBe('adult_required');
    expect(mails.length).toBe(0);
  });
});

describe('progress sync', () => {
  it('stores, returns and deletes keys per user', async () => {
    const c = await signUp();
    expect((await call(syncGet, ctx('/api/sync'))).status).toBe(401);
    const p = await call(syncPost, ctx('/api/sync', { cookie: c, body: { set: { 'toefl.done': '{"a":1}', 'ielts.hist': '[]' } } }));
    expect(p.status).toBe(200);
    let g = (await (await call(syncGet, ctx('/api/sync', { cookie: c }))).json()) as any;
    expect(g.set).toEqual({ 'toefl.done': '{"a":1}', 'ielts.hist': '[]' });
    await call(syncPost, ctx('/api/sync', { cookie: c, body: { del: ['ielts.hist'] } }));
    g = (await (await call(syncGet, ctx('/api/sync', { cookie: c }))).json()) as any;
    expect(g.del).toEqual(['ielts.hist']);
    expect((await call(syncPost, ctx('/api/sync', { cookie: c, body: { set: { 'prepvio.unlock': '1' } } }))).status).toBe(400);

    const other = await signUp('carl@example.com');
    const g2 = (await (await call(syncGet, ctx('/api/sync', { cookie: other }))).json()) as any;
    expect(g2.set).toEqual({});
  });

  it('deletes the account with all data', async () => {
    const c = await signUp();
    await call(syncPost, ctx('/api/sync', { cookie: c, body: { set: { 'toefl.done': '{}' } } }));
    expect((await call(del, ctx('/api/account/delete', { cookie: c, body: { password: 'nope nope nope' } }))).status).toBe(401);
    expect((await call(del, ctx('/api/account/delete', { cookie: c, body: { password: 'correct horse battery' } }))).status).toBe(200);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM progress').get().n).toBe(0);
    expect(env.DB.raw.prepare('SELECT COUNT(*) n FROM users').get().n).toBe(0);
  });
});

describe('passes via voucher', () => {
  it('opens the first 3 TOEFL mock tests for a basis voucher, once per person', async () => {
    env.VOUCHERS = 'TEST-BASIS=toefl:basis:5';
    const c = await signUp();
    let m = (await (await call(mocks, ctx('/api/mocks?exam=toefl', { cookie: c }))).json()) as any;
    expect(m.ids).toEqual([]);
    expect((await call(voucher, ctx('/api/voucher', { cookie: c, body: { code: 'nope' } }))).status).toBe(400);
    const r = await call(voucher, ctx('/api/voucher', { cookie: c, body: { code: 'test-basis' } }));
    expect(r.status).toBe(200);
    expect((await call(voucher, ctx('/api/voucher', { cookie: c, body: { code: 'TEST-BASIS' } }))).status).toBe(409);
    m = (await (await call(mocks, ctx('/api/mocks?exam=toefl', { cookie: c }))).json()) as any;
    expect(m.ids).toEqual(['A', 'B', 'C']);
    expect(m.items.cw.length).toBeGreaterThan(0);
    const ie = (await (await call(mocks, ctx('/api/mocks?exam=ielts', { cookie: c }))).json()) as any;
    expect(ie.ids).toEqual([]);
    const e = (await (await call(entitlements, ctx('/api/entitlements', { cookie: c }))).json()) as any;
    expect(e.toefl).toMatchObject({ active: true, plan: 'basis', mocks: 3 });
    expect(e.ielts.active).toBe(false);
  });
});
