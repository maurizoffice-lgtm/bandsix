import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeD1 } from './helpers/d1';
import { resetMigrationState, migrate } from '../functions/_lib/db';
import { onRequestPost as register } from '../functions/api/auth/register';
import { onRequestGet as verify } from '../functions/api/auth/verify';
import { onRequestPost as voucher } from '../functions/api/voucher';
import { onRequestPost as sync } from '../functions/api/sync';
import { onRequestGet as adminOverview, practiceSummary } from '../functions/api/admin/overview';
import { onRequestPost as unlock } from '../functions/api/admin/unlock';
import { onRequestPost as login } from '../functions/api/auth/login';

const KEY = 'long back office key 123';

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
  env = { DB: makeD1(), RESEND_API_KEY: 'test', VOUCHERS: 'LEO10=toefl:basis:20', ADMIN_EMAILS: 'Chef@Example.com, other@example.com', ADMIN_KEY: KEY };
  await migrate(env.DB);
  mails = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (String(url).includes('resend.com')) { mails.push(JSON.parse(String(init.body)).text); return new Response('{}'); }
    throw new Error('unexpected fetch ' + url);
  });
});

describe('back office', () => {
  it('is closed to visitors and to customers', async () => {
    expect((await call(adminOverview, ctx('/api/admin/overview'))).status).toBe(401);
    const c = await signUp('kunde@example.com');
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, c))).status).toBe(403);
    env.ADMIN_EMAILS = '';
    const boss = await signUp('chef@example.com');
    const r = await call(adminOverview, ctx('/api/admin/overview', undefined, boss));
    expect(r.status).toBe(403);
    expect(((await r.json()) as any).code).toBe('admin_no_emails');
    expect(((await (await call(adminOverview, ctx('/api/admin/overview', undefined, c))).json()) as any).code).toBe('admin_no_emails');
    env.ADMIN_EMAILS = 'chef@example.com';
    expect(((await (await call(adminOverview, ctx('/api/admin/overview', undefined, c))).json()) as any).code).toBe('not_admin');
  });

  it('shows customers, codes, practice and sent mails', async () => {
    const c = await signUp('kunde@example.com');
    await call(voucher, ctx('/api/voucher', { code: 'leo10' }, c));
    const done = JSON.stringify({ 'cw:1': {}, 'daily:2': {} });
    const hist = JSON.stringify([{ overall: 4.5 }]);
    const s = await call(sync, ctx('/api/sync', { set: { 'toefl.done': done, 'toefl.history': hist } }, c));
    expect(s.status).toBe(200);
    const boss = await signUp('chef@example.com');
    const adm = cookieOf(await call(unlock, ctx('/api/admin/unlock', { key: KEY }, boss)));
    const r = await call(adminOverview, ctx('/api/admin/overview', undefined, `${boss}; ${adm}`));
    expect(r.status).toBe(200);
    const d = (await r.json()) as any;
    expect(d.totals).toMatchObject({ users: 2, verified: 2, vouchers: 1, purchases: 0 });
    const k = d.users.find((u: any) => u.email === 'kunde@example.com');
    expect(k.purchases[0]).toMatchObject({ exam: 'toefl', product: 'basis', source: 'voucher', code: 'LEO10' });
    expect(k.practice.toefl).toEqual({ tasks: 2, mocks: 1, lastBand: 4.5 });
    expect(k.mails).toBe(1);
    expect(d.codes.LEO10).toMatchObject({ uses: 1, exam: 'toefl', product: 'basis' });
    expect(d.mails.some((m: any) => m.email === 'kunde@example.com' && m.kind === 'Bestätigung' && m.ok)).toBe(true);
  });

  it('needs the separate back-office password on top of the admin account', async () => {
    const boss = await signUp('chef@example.com');
    const locked = await call(adminOverview, ctx('/api/admin/overview', undefined, boss));
    expect(locked.status).toBe(403);
    expect(((await locked.json()) as any).code).toBe('admin_locked');
    const wrong = await call(unlock, ctx('/api/admin/unlock', { key: 'guess' }, boss));
    expect(wrong.status).toBe(403);
    expect(wrong.headers.get('set-cookie')).toBeNull();
    // customers cannot even try
    const c = await signUp('kunde@example.com');
    expect((await call(unlock, ctx('/api/admin/unlock', { key: KEY }, c))).status).toBe(403);
    // right key: works, but only together with the same login session
    const adm = cookieOf(await call(unlock, ctx('/api/admin/unlock', { key: KEY }, boss)));
    expect(adm.startsWith('__Host-pv_adm=')).toBe(true);
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, `${boss}; ${adm}`))).status).toBe(200);
    const other = cookieOf(await call(login, ctx('/api/auth/login', { email: 'chef@example.com', password: 'correct horse battery' })));
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, `${other}; ${adm}`))).status).toBe(403);
    // tampered or expired cookie
    const [, v] = adm.split('=');
    const [, sig] = v.split('.');
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, `${boss}; __Host-pv_adm=${Date.now() + 3600e3 * 7}.${sig}`))).status).toBe(403);
    vi.useFakeTimers({ now: Date.now() + 9 * 3600e3, toFake: ['Date'] });
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, `${boss}; ${adm}`))).status).toBe(403);
    vi.useRealTimers();
  });

  it('stays closed without a strong ADMIN_KEY and limits guessing', async () => {
    const boss = await signUp('chef@example.com');
    env.ADMIN_KEY = 'short';
    const r = await call(unlock, ctx('/api/admin/unlock', { key: 'short' }, boss));
    expect(r.status).toBe(403);
    expect(((await r.json()) as any).code).toBe('admin_no_key');
    env.ADMIN_KEY = KEY;
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await call(unlock, ctx('/api/admin/unlock', { key: 'nope' + i }, boss))).status);
    expect(codes.slice(0, 5).every((c) => c === 403)).toBe(true);
    expect(codes[5]).toBe(429);
    expect((await call(unlock, ctx('/api/admin/unlock', { key: KEY }, boss))).status).toBe(429);
  });

  it('summarises practice without reading answers', () => {
    expect(practiceSummary([{ k: 'ielts.done', v: '{"a":1}' }, { k: 'ielts.history', v: 'broken' }, { k: 'other.done', v: '{}' }]))
      .toEqual({ ielts: { tasks: 1, mocks: 0, lastBand: null } });
  });
});

import { adminList } from '../functions/_lib/admin';
describe('ADMIN_EMAILS parsing', () => {
  it('ignores quotes, brackets, mailto and separators', () => {
    expect(adminList({ ADMIN_EMAILS: '"Chef@Example.com"' } as any)).toEqual(['chef@example.com']);
    expect(adminList({ ADMIN_EMAILS: 'Name <a@b.de>; mailto:c@d.de\n e@f.de ' } as any)).toEqual(['a@b.de', 'c@d.de', 'e@f.de']);
  });
});
