import { describe, expect, it } from 'vitest';
import { onRequest } from '../functions/_middleware';

const run = (env: Record<string, string>, auth?: string) =>
  onRequest({
    request: new Request('https://prepvio.de/', { headers: auth ? { authorization: auth } : {} }),
    env,
    next: async () => new Response('site'),
  });
const basic = (pw: string) => 'Basic ' + btoa('x:' + pw);

describe('site lock', () => {
  it('shows the coming-soon page when nothing is configured', async () => {
    const r = await run({});
    expect(r.status).toBe(503);
    expect(await r.text()).toContain('Bald geht es los');
  });
  it('asks for the password and lets the right one in', async () => {
    expect((await run({ SITE_PASSWORD: 'geheim123' })).status).toBe(401);
    expect((await run({ SITE_PASSWORD: 'geheim123' }, basic('falsch'))).status).toBe(401);
    const ok = await run({ SITE_PASSWORD: 'geheim123' }, basic('geheim123'));
    expect(await ok.text()).toBe('site');
    expect(ok.headers.get('x-robots-tag')).toContain('noindex');
  });
  it('is open on launch day', async () => {
    expect(await (await run({ SITE_PUBLIC: 'true' })).text()).toBe('site');
  });
});
