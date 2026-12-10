import { describe, expect, it } from 'vitest';
import { onRequest } from '../functions/_middleware';

const run = (env: Record<string, string>, opts: { path?: string; auth?: string; cookie?: string; method?: string; body?: string } = {}) => {
  const headers: Record<string, string> = {};
  if (opts.auth) headers.authorization = opts.auth;
  if (opts.cookie) headers.cookie = opts.cookie;
  if (opts.body) headers['content-type'] = 'application/x-www-form-urlencoded';
  return onRequest({
    request: new Request('https://prepvio.de' + (opts.path || '/'), { method: opts.method || 'GET', headers, body: opts.body }),
    env,
    next: async () => new Response('site'),
  });
};
const basic = (pw: string) => 'Basic ' + btoa('x:' + pw);
const ENV = { SITE_PASSWORD: 'geheim123' };
const login = (pw: string, next = '/') =>
  run(ENV, { path: '/__zugang', method: 'POST', body: `password=${encodeURIComponent(pw)}&next=${encodeURIComponent(next)}` });

describe('site lock', () => {
  it('shows the coming-soon page when nothing is configured', async () => {
    const r = await run({});
    expect(r.status).toBe(503);
    expect(await r.text()).toContain('Bald geht es los');
  });

  it('shows a password page (no browser pop-up) and lets the right password in with a cookie', async () => {
    const r = await run(ENV, { path: '/?reset=abc' });
    expect(r.status).toBe(401);
    expect(r.headers.get('www-authenticate')).toBeNull();
    const page = await r.text();
    expect(page).toContain('Zugangspasswort');
    expect(page).toContain('value="/?reset=abc"');

    expect((await login('falsch')).status).toBe(401);
    const ok = await login('geheim123', '/?konto=bestaetigt');
    expect(ok.status).toBe(303);
    expect(ok.headers.get('location')).toBe('/?konto=bestaetigt');
    const cookie = ok.headers.get('set-cookie')!.split(';')[0];
    expect(cookie).toMatch(/^__Host-pv_gate=[0-9a-f]{64}$/);

    const inside = await run(ENV, { cookie });
    expect(await inside.text()).toBe('site');
    expect(inside.headers.get('x-robots-tag')).toContain('noindex');
    // a changed password locks old cookies out
    expect((await run({ SITE_PASSWORD: 'neu-456789' }, { cookie })).status).toBe(401);
  });

  it('never redirects to another site', async () => {
    expect((await login('geheim123', 'https://evil.example')).headers.get('location')).toBe('/');
    expect((await login('geheim123', '//evil.example')).headers.get('location')).toBe('/');
  });

  it('still accepts the password via Basic auth', async () => {
    expect((await run(ENV, { auth: basic('falsch') })).status).toBe(401);
    expect(await (await run(ENV, { auth: basic('geheim123') })).text()).toBe('site');
  });

  it('keeps the e-mail confirmation link and the health check open, answers the API with JSON', async () => {
    expect(await (await run(ENV, { path: '/api/auth/verify?t=x' })).text()).toBe('site');
    expect(await (await run(ENV, { path: '/api/health' })).text()).toBe('site');
    const api = await run(ENV, { path: '/api/auth/me' });
    expect(api.status).toBe(401);
    expect(await api.json()).toEqual({ ok: false, code: 'locked' });
  });

  it('shows a hint when the confirmation link lands on the password page', async () => {
    expect(await (await run(ENV, { path: '/?konto=bestaetigt' })).text()).toContain('E-Mail ist bestätigt');
  });

  it('is open on launch day', async () => {
    expect(await (await run({ SITE_PUBLIC: 'true' })).text()).toBe('site');
  });
});
