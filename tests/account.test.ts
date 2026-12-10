import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeD1 } from './helpers/d1';
import { resetMigrationState, migrate } from '../functions/_lib/db';
import { onRequestPost as register } from '../functions/api/auth/register';
import { onRequestGet as verify } from '../functions/api/auth/verify';
import { onRequestPost as login } from '../functions/api/auth/login';
import { onRequestPost as voucher } from '../functions/api/voucher';
import { onRequestGet as overview, deviceName } from '../functions/api/account/overview';
import { onRequestPost as profile } from '../functions/api/account/profile';
import { onRequestPost as password } from '../functions/api/account/password';
import { onRequestPost as devices } from '../functions/api/account/devices';
import { onRequestGet as exportData } from '../functions/api/account/export';

const ORIGIN = 'https://prepvio.de';
let env: any;
let mails: string[];

function ctx(path: string, body?: unknown, cookie?: string, ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/130.0 Safari/537.36') {
  const headers = new Headers({ 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4', origin: ORIGIN, 'user-agent': ua });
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
const PW = 'correct horse battery';
async function signUp() {
  await call(register, ctx('/api/auth/register', { email: 'anna@example.com', password: PW, adult: true }));
  const token = decodeURIComponent(mails[mails.length - 1].match(/verify\?t=(\S+)/)![1]);
  return cookieOf(await call(verify, ctx('/api/auth/verify?t=' + encodeURIComponent(token))));
}
const get = async (fn: any, c: string) => (await (await call(fn, ctx('/api/account/overview', undefined, c))).json()) as any;

beforeEach(async () => {
  resetMigrationState();
  env = { DB: makeD1(), RESEND_API_KEY: 'test', VOUCHERS: 'TPLUS=toefl:plus:9' };
  await migrate(env.DB);
  mails = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    if (String(url).includes('resend.com')) { mails.push(JSON.parse(String(init.body)).text); return new Response('{}'); }
    throw new Error('unexpected fetch ' + url);
  });
});

describe('account page API', () => {
  it('needs a login', async () => {
    expect((await call(overview, ctx('/api/account/overview'))).status).toBe(401);
    expect((await call(exportData, ctx('/api/account/export'))).status).toBe(401);
  });

  it('shows profile, passes, purchases and devices', async () => {
    const c = await signUp();
    await call(voucher, ctx('/api/voucher', { code: 'TPLUS' }, c));
    const o = await get(overview, c);
    expect(o.user).toMatchObject({ email: 'anna@example.com', name: '', news: false, hasPassword: true });
    expect(o.passes.toefl).toMatchObject({ active: true, plan: 'plus', mocks: 6, aiLeft: 40 });
    expect(o.purchases).toEqual([expect.objectContaining({ exam: 'toefl', product: 'plus', source: 'voucher' })]);
    expect(o.devices).toEqual([expect.objectContaining({ current: true, device: 'Chrome auf Mac' })]);
  });

  it('saves name and news choice, cleans the name', async () => {
    const c = await signUp();
    const r = await call(profile, ctx('/api/account/profile', { name: '  Anna <b>K</b> ', news: true }, c));
    expect(((await r.json()) as any).user).toMatchObject({ name: 'Anna bK/b', news: true });
    expect((await call(profile, ctx('/api/account/profile', { news: 'yes' }, c))).status).toBe(400);
  });

  it('changes the password only with the current one and signs out other devices', async () => {
    const c = await signUp();
    const other = cookieOf(await call(login, ctx('/api/auth/login', { email: 'anna@example.com', password: PW }, undefined, 'Mozilla/5.0 (iPhone) Safari/605.1')));
    expect((await get(overview, c)).devices).toHaveLength(2);
    expect((await call(password, ctx('/api/account/password', { current: 'falsch-falsch', password: 'new password 123' }, c))).status).toBe(401);
    expect((await call(password, ctx('/api/account/password', { current: PW, password: 'new password 123' }, c))).status).toBe(200);
    expect((await call(overview, ctx('/api/account/overview', undefined, other))).status).toBe(401);
    expect((await call(login, ctx('/api/auth/login', { email: 'anna@example.com', password: 'new password 123' }))).status).toBe(200);
  });

  it('signs out a single other device, not the current one', async () => {
    const c = await signUp();
    const other = cookieOf(await call(login, ctx('/api/auth/login', { email: 'anna@example.com', password: PW }, undefined, 'Mozilla/5.0 (Linux; Android 14) Chrome/130.0')));
    const o = await get(overview, c);
    const cur = o.devices.find((d: any) => d.current);
    const phone = o.devices.find((d: any) => !d.current);
    expect(phone.device).toBe('Chrome auf Android');
    expect((await call(devices, ctx('/api/account/devices', { id: cur.id }, c))).status).toBe(400);
    expect((await call(devices, ctx('/api/account/devices', { id: phone.id }, c))).status).toBe(200);
    expect((await call(overview, ctx('/api/account/overview', undefined, other))).status).toBe(401);
    expect((await call(overview, ctx('/api/account/overview', undefined, c))).status).toBe(200);
  });

  it('exports all stored data as a download', async () => {
    const c = await signUp();
    const r = await call(exportData, ctx('/api/account/export', undefined, c));
    expect(r.headers.get('content-disposition')).toContain('prepvio-daten.json');
    const d = (await r.json()) as any;
    expect(d.account.email).toBe('anna@example.com');
    expect(JSON.stringify(d)).not.toContain('password_hash');
    expect(d).toHaveProperty('progress');
  });

  it('names devices', () => {
    expect(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit Version/18.0 Mobile Safari/604.1')).toBe('Safari auf iPhone');
    expect(deviceName(null)).toBe('Browser');
  });
});
