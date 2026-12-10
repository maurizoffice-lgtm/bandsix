import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LEGACY_FILES } from '../src/generated/legacy-files';
import { allMocks } from './helpers/mocks';

// Guards for the domain rules in CLAUDE.md section 5 and for the free-tier numbers on the landing page.
const ctx = vm.createContext({ window: { __PREPVIO_MOCKS: allMocks('toefl') } });
for (const f of LEGACY_FILES.filter((f) => f !== 'p3_engine.js')) {
  vm.runInContext(readFileSync(`public/legacy/${f}`, 'utf8'), ctx, { filename: f });
}
const engine = readFileSync('public/legacy/p3_engine.js', 'utf8');
const cwSrc = engine.match(/const CWC = \{\};\nfunction cwBuild[\s\S]*?\n\}\n/);
if (!cwSrc) throw new Error('cwBuild not found in engine');
vm.runInContext(`${cwSrc[0]};globalThis.cwBuild = cwBuild;`, ctx);
const { POOL, MOCKS } = vm.runInContext('({POOL, MOCKS})', ctx) as { POOL: Record<string, any[]>; MOCKS: any[] };
const cwBuild = (ctx as any).cwBuild as (item: any) => { n: number; toks: { stem?: string; miss?: string }[] };

const SECTIONS = ['reading', 'listening', 'writing', 'speaking'];
const mockKeys = new Set<string>();
for (const m of MOCKS) for (const s of SECTIONS) for (const [t, ids] of Object.entries(m[s] as Record<string, string[]>)) ids.forEach((id) => mockKeys.add(`${t}:${id}`));
const trainPool = (t: string) => POOL[t].filter((x) => !mockKeys.has(`${t}:${x.id}`));

describe('Complete the Words', () => {
  it('every text yields exactly 10 gaps (mock length depends on it)', () => {
    for (const it of POOL.cw) expect(cwBuild(it).n, it.id).toBe(10);
  });
  it('never blanks capitalised words and keeps the first half of each word', () => {
    for (const it of POOL.cw) {
      for (const t of cwBuild(it).toks) {
        if (t.stem === undefined) continue;
        const word = t.stem + t.miss;
        expect(/^[A-Z]/.test(word), `${it.id}: ${word}`).toBe(false);
        expect(t.stem.length, `${it.id}: ${word}`).toBe(Math.max(1, Math.floor(word.length / 2)));
      }
    }
  });
});

describe('training and mock tests', () => {
  it('every task type has training items that are not part of a mock test', () => {
    for (const t of Object.keys(POOL)) expect(trainPool(t).length, t).toBeGreaterThan(0);
  });

  it('the free-task count on the landing page matches FREE_LIMIT', () => {
    const ext = readFileSync('public/ext/app-ext.js', 'utf8');
    const lim = ext.match(/const FREE_LIMIT = (\{[^}]*\})/);
    expect(lim).toBeTruthy();
    const FREE_LIMIT = vm.runInNewContext(`(${lim![1]})`) as Record<string, number>;
    let free = 0;
    for (const t of Object.keys(POOL)) {
      const n = trainPool(t).length;
      if (FREE_LIMIT[t] !== undefined) expect(FREE_LIMIT[t], `${t} limit must leave paid items`).toBeLessThan(n);
      free += FREE_LIMIT[t] === undefined ? n : Math.min(n, FREE_LIMIT[t]);
    }
    const html = readFileSync('index.html', 'utf8');
    const claims = [...html.matchAll(/(\d+)(?:<\/b>)? Aufgaben gratis/g)].map((m) => Number(m[1]));
    expect(claims.length).toBeGreaterThan(0);
    for (const c of claims) expect(c).toBe(free);
  });

  it('landing page numbers match the content (free, total, per section, mocks)', () => {
    const html = readFileSync('index.html', 'utf8');
    const total = Object.keys(POOL).reduce((a, t) => a + trainPool(t).length, 0);
    for (const m of html.matchAll(/Alle (\d+) Übungsaufgaben/g)) expect(Number(m[1])).toBe(total);
    const mocks = vm.runInContext('MOCKS.length', ctx);
    // total-count claims only; tier cards name their own smaller counts
    const totalClaims = [...html.matchAll(/(?:<b>(\d+)<\/b>|Alle (\d+)) Probetests/g)];
    // pass cards name planned counts (3/6/+4, max. 10); MOCKS may not exceed that
    expect(mocks).toBeLessThanOrEqual(10);
    for (const m of totalClaims) expect(Number(m[1] ?? m[2])).toBe(mocks);
    const ext = readFileSync('public/ext/app-ext.js', 'utf8');
    const FREE_LIMIT = vm.runInNewContext(`(${ext.match(/const FREE_LIMIT = (\{[^}]*\})/)![1]})`) as Record<string, number>;
    const secs: Record<string, string[]> = { Reading: ['cw', 'daily', 'acad'], Listening: ['lcr', 'lconv', 'lann', 'ltalk'], Writing: ['bas', 'email', 'disc'], Speaking: ['repeat', 'interview'] };
    for (const [name, types] of Object.entries(secs)) {
      const free = types.reduce((a, t) => a + Math.min(trainPool(t).length, FREE_LIMIT[t] ?? Infinity), 0);
      const m = html.match(new RegExp(`<li>${name}: (?:alle )?(\\d+) Aufgaben</li>`));
      expect(m, name).toBeTruthy();
      expect(Number(m![1]), name).toBe(free);
    }
  });

  it('pass prices on the landing page match the app', () => {
    const ext = readFileSync('public/ext/app-ext.js', 'utf8');
    const PRICES = vm.runInNewContext(`(${ext.match(/const PRICES = (\{[^}]*\})/)![1]})`) as Record<string, string>;
    const html = readFileSync('index.html', 'utf8');
    for (const [k, v] of Object.entries(PRICES)) {
      const m = html.match(new RegExp(`data-price="${k}"[^>]*>(?:<b>)?([^<]+)<`));
      expect(m, k).toBeTruthy();
      expect(m![1].trim(), k).toBe(v);
    }
  });

  it('passes: Basis 3 mocks, Plus 6, add-on +4, max. 10 per test', () => {
    const ext = readFileSync('public/ext/app-ext.js', 'utf8');
    const plans = [...ext.matchAll(/\{id:'(basis|plus)'[^}]*mocks:(\d+)/g)].map(m => [m[1], Number(m[2])]);
    expect(plans).toEqual([['basis', 3], ['plus', 6]]);
    const addon = Number(ext.match(/const ADDON = \{[^}]*mocks:(\d+)/)![1]);
    const max = Number(ext.match(/const MAX_MOCKS = (\d+)/)![1]);
    expect(addon).toBe(4);
    expect(6 + addon).toBe(max);
    const html = readFileSync('index.html', 'utf8');
    expect(html).not.toMatch(/Komplett-Pass/);
  });
});
