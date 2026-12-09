// Copies the prototype (prototype/src) into the web app without changing its content.
// - strips the <script> wrappers so the files can be loaded as classic scripts
// - extracts the CSS from the shell
// - applies a few small, listed text patches (product name, provider names)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';

const SRC = 'prototype/src';
const OUT = 'public/legacy';
mkdirSync(OUT, { recursive: true });
mkdirSync('src/generated', { recursive: true });

const strip = (s) => s.replace(/^\s*<script>\s*/, '').replace(/\s*<\/script>\s*$/, '\n');

// Load order matters: later files push into POOL and MOCKS defined by earlier ones.
const content = [
  'c1_reading.js', 'c2_listening.js', 'c3_ws.js', 'c4_train.js', 'c5_listen2.js',
  'c6_mock_items.js', 'c7_mock_lcr_a.js', 'c8_mock_c.js', 'c9_mock_lcr_c.js', 'c10_mock_d.js',
  'c11_mock_lcr_d.js', 'c12_mock_bas.js', 'c13_speaking_extra.js', 'c14_train_new.js', 'c15_mock_e.js',
  'c16_mock_f.js', 'c17_mock_g.js', 'c18_mock_h.js', 'c19_mock_i.js', 'c20_mock_j.js',
];
for (const f of content.filter((f) => existsSync(`${SRC}/${f}`))) writeFileSync(`${OUT}/${f}`, strip(readFileSync(`${SRC}/${f}`, 'utf8')));

// Engine patches: each must match exactly once, otherwise the build fails.
const PATCHES = [
  // No premium voices exist on the website, so the default option must not promise them.
  [`'Automatisch (Claude-Stimmen, sonst Browser)'`, `'Automatisch (beste verfügbare Stimme)'`],
  [`eng==='claude'?'Claude-Stimmen (vier Stimmen)'`, `eng==='claude'?'Premium-Stimmen (vier Stimmen)'`],
  [`'Analyse von Claude'`, `'KI-Analyse'`],
];
let engine = strip(readFileSync(`${SRC}/p3_engine.js`, 'utf8'));
for (const [from, to] of PATCHES) {
  const n = engine.split(from).length - 1;
  if (n !== 1) throw new Error(`engine patch matched ${n} times: ${from}`);
  engine = engine.replace(from, to);
}
writeFileSync(`${OUT}/p3_engine.js`, engine);
// The app loads exactly these files, in this order.
writeFileSync('src/generated/legacy-files.ts', `export const LEGACY_FILES = ${JSON.stringify([...content.filter((f) => existsSync(`${SRC}/${f}`)), 'p3_engine.js'])};\n`);

const shell = readFileSync(`${SRC}/p1_shell.html`, 'utf8');
const css = shell.match(/<style>([\s\S]*?)<\/style>/)[1];
writeFileSync('src/generated/prototype.css', css);
// IELTS content: prototype/ielts/i_*.js, loaded after a tiny pool helper and before public/ielts/ielts-app.js.
mkdirSync('public/ielts/content', { recursive: true });
const ieltsOrder = ['i_train_reading.js', 'i_train_listening.js', 'i_train_ws.js', 'i_mockA_listening.js', 'i_mockA_rws.js', 'i_mockB_listening.js', 'i_mockB_rws.js', 'i_mockC_listening.js', 'i_mockC_rws.js', ...['D', 'E', 'F', 'G', 'H', 'I', 'J'].flatMap((L) => [`i_mock${L}_listening.js`, `i_mock${L}_rws.js`])];
const ieltsFiles = ieltsOrder.filter((f) => readdirSync('prototype/ielts').includes(f));
writeFileSync('public/ielts/content/pool.js', 'window.IELTS_POOL = {};\nwindow.IELTS_ADD = function (type, items) { (window.IELTS_POOL[type] = window.IELTS_POOL[type] || []).push(...items); };\n');
for (const f of ieltsFiles) writeFileSync(`public/ielts/content/${f}`, readFileSync(`prototype/ielts/${f}`, 'utf8'));
writeFileSync('src/generated/ielts-files.ts', `export const IELTS_FILES = ${JSON.stringify(['content/pool.js', ...ieltsFiles.map((f) => 'content/' + f)])};\n`);
console.log('prototype imported');
