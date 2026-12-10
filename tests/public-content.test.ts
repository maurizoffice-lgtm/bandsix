import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { allMocks } from './helpers/mocks';

// Mock tests are sold: none of their texts may reach the public site.
const publicText = [
  ...readdirSync('public/legacy').map((f) => readFileSync(`public/legacy/${f}`, 'utf8')),
  ...readdirSync('public/ielts/content').map((f) => readFileSync(`public/ielts/content/${f}`, 'utf8')),
].join('\n');

const sample = (it: any): string =>
  String(it.text || it.s || it.passage || it.prompt || (it.qs && it.qs[0] && (it.qs[0].q || it.qs[0])) || (it.groups && JSON.stringify(it.groups[0]).slice(0, 200)) || '');

describe('public content', () => {
  for (const exam of ['toefl', 'ielts'] as const) {
    it(`${exam}: contains no mock item text`, () => {
      let checked = 0;
      for (const items of Object.values(allMocks(exam))) {
        for (const it of items) {
          const s = sample(it).slice(0, 80);
          if (s.length < 30) continue;
          checked++;
          expect(publicText.includes(s), `${it.id}: ${s}`).toBe(false);
        }
      }
      expect(checked).toBeGreaterThan(100);
    });
  }
});
