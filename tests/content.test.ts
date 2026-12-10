import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LEGACY_FILES } from '../src/generated/legacy-files';
import { allMocks } from './helpers/mocks';

// Load the content files exactly as the browser does (classic scripts, shared global scope),
// with every mock test handed out by the server (as for someone who owns all of them).
function loadContent() {
  const ctx = vm.createContext({ console, window: { __PREPVIO_MOCKS: allMocks('toefl') } });
  const files = LEGACY_FILES.filter((f) => f !== 'p3_engine.js');
  for (const f of files) {
    vm.runInContext(readFileSync(`public/legacy/${f}`, 'utf8'), ctx, { filename: f });
  }
  return vm.runInContext('({POOL, MOCKS})', ctx) as { POOL: Record<string, any[]>; MOCKS: any[] };
}

const { POOL, MOCKS } = loadContent();
const TYPES = ['cw', 'daily', 'acad', 'lcr', 'lconv', 'lann', 'ltalk', 'bas', 'email', 'disc', 'repeat', 'interview'];

const questions = (type: string, item: any): number => {
  if (type === 'cw') return 10;
  if (type === 'lcr' || type === 'bas' || type === 'email' || type === 'disc') return 1;
  if (type === 'repeat') return item.items.length;
  return item.qs.length;
};

describe('content pool', () => {
  it('has items for all eleven task types', () => {
    for (const t of TYPES) expect(POOL[t]?.length, t).toBeGreaterThan(0);
  });
  it('has unique ids per type', () => {
    for (const t of TYPES) {
      const ids = POOL[t].map((x) => x.id);
      expect(new Set(ids).size, t).toBe(ids.length);
    }
  });
  it('multiple-choice questions have 4 options and a valid answer', () => {
    const check = (q: any, where: string) => {
      expect(q.o, where).toHaveLength(4);
      expect(Number.isInteger(q.a) && q.a >= 0 && q.a < 4, where).toBe(true);
    };
    for (const t of ['daily', 'acad', 'lconv', 'lann', 'ltalk']) for (const it of POOL[t]) for (const q of it.qs) check(q, `${t}/${it.id}`);
    for (const it of POOL.lcr) check(it, `lcr/${it.id}`);
  });
});

describe('mock tests', () => {
  it('has exactly mocks A to J (no test built from ETS material)', () => {
    expect(MOCKS.map((m) => m.id)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']);
  });
  it('mock items are marked mock-only and never used twice', () => {
    const seen = new Set<string>();
    for (const m of MOCKS) for (const sec of ['reading', 'listening', 'writing', 'speaking'])
      for (const [t, ids] of Object.entries(m[sec] as Record<string, string[]>)) for (const i of ids) {
        const key = `${t}:${i}`;
        expect(seen.has(key), key).toBe(false);
        seen.add(key);
        expect(POOL[t].find((x) => x.id === i)?.mock, key).toBe(true);
      }
  });
  for (const id of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']) {
    it(`mock ${id} has full ETS length (R 50, L 47, W 12, S 11)`, () => {
      const m = MOCKS.find((x) => x.id === id);
      const count = (sec: string) =>
        Object.entries(m[sec] as Record<string, string[]>).reduce((sum, [t, ids]) =>
          sum + ids.reduce((s, i) => {
            const item = POOL[t].find((x) => x.id === i);
            expect(item, `${t}/${i}`).toBeTruthy();
            return s + questions(t, item);
          }, 0), 0);
      expect(count('reading')).toBe(50);
      expect(count('listening')).toBe(47);
      expect(count('writing')).toBe(12);
      expect(count('speaking')).toBe(11);
    });
  }
});
