import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeD1 } from './helpers/d1';
import { resetMigrationState, migrate } from '../functions/_lib/db';
import { onRequestPost as register } from '../functions/api/auth/register';
import { onRequestGet as verify } from '../functions/api/auth/verify';
import { onRequestPost as voucher } from '../functions/api/voucher';
import { onRequestPost as sync } from '../functions/api/sync';
import { onRequestGet as adminOverview, practiceSummary } from '../functions/api/admin/overview';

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
  env = { DB: makeD1(), RESEND_API_KEY: 'test', VOUCHERS: 'LEO10=toefl:basis:20', ADMIN_EMAILS: 'Chef@Example.com, other@example.com' };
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
    expect((await call(adminOverview, ctx('/api/admin/overview', undefined, boss))).status).toBe(403);
  });

  it('shows customers, codes, practice and sent mails', async () => {
    const c = await signUp('kunde@example.com');
    await call(voucher, ctx('/api/voucher', { code: 'leo10' }, c));
    const done = JSON.stringify({ 'cw:1': {}, 'daily:2': {} });
    const hist = JSON.stringify([{ overall: 4.5 }]);
    const s = await call(sync, ctx('/api/sync', { set: { 'toefl.done': done, 'toefl.history': hist } }, c));
    expect(s.status).toBe(200);
    const boss = await signUp('chef@example.com');
    const r = await call(adminOverview, ctx('/api/admin/overview', undefined, boss));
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

  it('summarises practice without reading answers', () => {
    expect(practiceSummary([{ k: 'ielts.done', v: '{"a":1}' }, { k: 'ielts.history', v: 'broken' }, { k: 'other.done', v: '{}' }]))
      .toEqual({ ielts: { tasks: 1, mocks: 0, lastBand: null } });
  });
});
