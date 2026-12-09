import { describe, it, expect } from 'vitest';
// @ts-expect-error plain JS module without types
import { loadToefl, loadIelts, check } from '../scripts/overlap-check.mjs';

// Mock tests must not repeat or closely resemble each other or any training task of the same exam.
// See scripts/overlap-check.mjs for how similarity is measured; run it with --report to see the topic list.
describe('mock test overlap', () => {
  for (const [name, load] of [['TOEFL', loadToefl], ['IELTS', loadIelts]] as const) {
    it(`${name}: no mock item is too similar to another mock or a training item`, () => {
      const hits = check(load()).map((h: any) => `${h.kind} ${h.score.toFixed(2)} ${h.a.type}/${h.a.id} ~ ${h.b.type}/${h.b.id}`);
      expect(hits).toEqual([]);
    });
  }
});
