import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Legal pages must be reachable from every page, carry the trademark notices,
// and must not go live with unfilled placeholders (deploy runs these tests first).
const LEGAL = ['impressum', 'datenschutz', 'nutzungsbedingungen', 'widerruf'];
const PAGES = ['index', ...LEGAL];
const read = (n: string) => readFileSync(`${n}.html`, 'utf8');

describe('legal pages', () => {
  it('are built as separate pages', () => {
    const cfg = readFileSync('vite.config.ts', 'utf8');
    for (const n of PAGES) expect(cfg, n).toContain(`'${n}'`);
  });

  it('every page links to all legal pages and carries the ETS/IELTS notices', () => {
    for (const p of PAGES) {
      const html = read(p);
      for (const n of LEGAL) expect(html, `${p} -> ${n}`).toContain(`href="${n}.html"`);
      expect(html, p).toContain('Dieses Angebot wird von ETS weder unterstützt noch genehmigt.');
      expect(html, p).toContain('IELTS® ist eine eingetragene Marke');
      expect(html, p).toContain('KI-Hinweis');
    }
  });

  it('have no unfilled placeholders', () => {
    for (const p of PAGES) expect(read(p), p).not.toContain('{{TODO');
  });
});
