import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LEGACY_FILES } from '../src/generated/legacy-files';

// Guards for the domain rules in CLAUDE.md section 5 and for the free-tier numbers on the landing page.
const ctx = vm.createContext({});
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
});
