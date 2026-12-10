// Loads the full trainer content (training pool + mock tests) from prototype/ in Node,
// exactly as the browser would run the classic scripts. Used by the build and the tests.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import vm from 'node:vm';

export const TOEFL_SRC = 'prototype/src';
export const TOEFL_FILES = [
  'c1_reading.js', 'c2_listening.js', 'c3_ws.js', 'c4_train.js', 'c5_listen2.js',
  'c6_mock_items.js', 'c7_mock_lcr_a.js', 'c8_mock_c.js', 'c9_mock_lcr_c.js', 'c10_mock_d.js',
  'c11_mock_lcr_d.js', 'c12_mock_bas.js', 'c13_speaking_extra.js', 'c14_train_new.js', 'c15_mock_e.js',
  'c16_mock_f.js', 'c17_mock_g.js', 'c18_mock_h.js', 'c19_mock_i.js', 'c20_mock_j.js',
].filter((f) => existsSync(`${TOEFL_SRC}/${f}`));

export const strip = (s) => s.replace(/^\s*<script>\s*/, '').replace(/\s*<\/script>\s*$/, '\n');

/** TOEFL: {POOL, MOCKS, helpers} after all content scripts ran. */
export function loadToefl() {
  const ctx = vm.createContext({ console });
  for (const f of TOEFL_FILES) vm.runInContext(strip(readFileSync(`${TOEFL_SRC}/${f}`, 'utf8')), ctx, { filename: f });
  const out = vm.runInContext('({POOL, MOCKS, helpers: [__h.toString(), __shuf.toString()]})', ctx);
  return { ...JSON.parse(JSON.stringify({ POOL: out.POOL, MOCKS: out.MOCKS })), helpers: out.helpers };
}

/** Every item id a TOEFL mock test uses, per mock: {A: {cw: ['cw1', ...], ...}, ...}. */
export function toeflMockIds(MOCKS) {
  const out = {};
  for (const m of MOCKS) {
    const per = (out[m.id] = {});
    for (const k of ['reading', 'listening', 'writing', 'speaking']) for (const [t, ids] of Object.entries(m[k] || {})) (per[t] ||= []).push(...ids);
  }
  return out;
}

export const IELTS_SRC = 'prototype/ielts';
const ieltsOrder = ['i_train_reading.js', 'i_train_listening.js', 'i_train_ws.js',
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].flatMap((L) => [`i_mock${L}_listening.js`, `i_mock${L}_rws.js`])];
export const IELTS_FILES = ieltsOrder.filter((f) => readdirSync(IELTS_SRC).includes(f));
export const IELTS_TRAIN_FILES = IELTS_FILES.filter((f) => f.startsWith('i_train_'));
export const IELTS_MOCK_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'].filter((L) => IELTS_FILES.includes(`i_mock${L}_rws.js`));

/** IELTS: the full pool {type: [items]}. */
export function loadIelts() {
  const ctx = vm.createContext({ console });
  vm.runInContext('var window = globalThis; window.IELTS_POOL = {}; window.IELTS_ADD = function (t, items) { (window.IELTS_POOL[t] = window.IELTS_POOL[t] || []).push(...items); };', ctx);
  for (const f of IELTS_FILES) vm.runInContext(readFileSync(`${IELTS_SRC}/${f}`, 'utf8'), ctx, { filename: f });
  return JSON.parse(JSON.stringify(vm.runInContext('window.IELTS_POOL', ctx)));
}
