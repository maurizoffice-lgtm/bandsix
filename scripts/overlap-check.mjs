// Content overlap check for the mock tests (TOEFL and IELTS).
// Rule: no mock-test item may repeat or closely resemble another mock item or any training item
// of the same exam (topic, passage, question or prompt).
//
// How it works
// - every item becomes a "document": its title/topic/setting plus all of its text, script and questions
// - long items (passages, talks, conversations, prompts) are compared with TF-IDF cosine similarity
//   on content words (stop words removed, crude stemming), so two texts about the same subject score high
//   even with different wording
// - short items (Choose a Response, Build a Sentence, single prompts, interview and speaking questions)
//   are compared sentence by sentence with word-trigram overlap, to catch near-identical lines
// - titles are compared on shared content words (e.g. "Coral Bleaching" vs "Coral Reefs")
//
// Usage: node scripts/overlap-check.mjs [--report docs/content-overlap.md]
// Exit code 1 if any pair is above the limits. tests/overlap.test.ts runs the same check.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';

export const LIMITS = { doc: 0.3, title: 0.5, line: 0.6 };

const STOP = new Set(`a about above after again against all also am an and any are aren't as at be because been before being
below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from
further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd
i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other
ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their
theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very
was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's with
won't would wouldn't you you'd you'll you're you've your yours yourself yourselves just like get got go going one two three four
five six seven eight nine ten first second also well really yeah okay oh right so um uh actually much many may might must will
shall would could new old good make made said say says think know see way thing things lot bit even still back now time
people student students professor man woman according paragraph passage text following which question best answer write
true false given statement statements choose correct letter option options word words closest meaning lecture talk mainly
because reason why what does mean main idea suggest suggests inferred infer author mention mentions mentioned`.split(/\s+/));

const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s|ly)$/, '').replace(/(.)\1$/, '$1');
const tokens = (s) => String(s || '').toLowerCase().replace(/[’']/g, "'").match(/[a-z][a-z']+/g) || [];
const content = (s) => tokens(s).filter((w) => w.length > 2 && !STOP.has(w)).map(stem).filter((w) => w.length > 2);

/* ---------- loading ---------- */
export function loadToefl() {
  const ctx = vm.createContext({ console });
  const files = JSON.parse(readFileSync('src/generated/legacy-files.ts', 'utf8').match(/\[.*\]/)[0]).filter((f) => f !== 'p3_engine.js');
  for (const f of files) vm.runInContext(readFileSync(`public/legacy/${f}`, 'utf8'), ctx, { filename: f });
  const { POOL, MOCKS } = vm.runInContext('({POOL, MOCKS})', ctx);
  const mockOf = {};
  for (const m of MOCKS) for (const sec of ['reading', 'listening', 'writing', 'speaking'])
    for (const [t, ids] of Object.entries(m[sec])) for (const id of ids) mockOf[t + ':' + id] = m.id;
  const items = [];
  for (const [type, list] of Object.entries(POOL)) for (const it of list) {
    const mock = mockOf[type + ':' + it.id] || (it.mock ? '?' : null);
    const qs = (it.qs || []).map((q) => (typeof q === 'string' ? q : [q.q, ...(q.o || [])].join(' '))).join(' \n');
    let title = it.title || it.topic || it.setting || it.scene || it.course || it.situation || '';
    let body = [it.text, it.s, (it.lines || []).map((l) => l[2]).join(' '), it.situation, it.task, (it.bullets || []).join(' '),
      it.prof && it.prof.text, (it.posts || []).map((p) => p.text).join(' '), (it.items || []).join(' '), it.intro, qs, it.desc].filter(Boolean).join(' \n');
    let lines = [];
    if (type === 'lcr') { title = ''; lines = [it.s]; }
    if (type === 'bas') { title = ''; body = [it.ctx, it.pre, ...(it.ans || []), it.post].join(' '); lines = [[it.ctx, it.pre, ...(it.ans || []), it.post].join(' ')]; }
    if (type === 'repeat') lines = it.items || [];
    if (type === 'interview') lines = it.qs || [];
    items.push({ exam: 'TOEFL', type, id: it.id, mock, title, body, lines, long: !['lcr', 'bas'].includes(type) });
  }
  return items;
}

// Standard IELTS instruction sentences are the same in every task and must not count as overlap.
const BOILER = [/To what extent do you agree or disagree\??/gi, /Give reasons for your answer and include any relevant examples from your own knowledge or experience\.?/gi,
  /Write at least \d+ words\.?/gi, /Summari[sz]e the information by selecting and reporting the main features,? and make comparisons where relevant\.?/gi,
  /Do the advantages of this( development)? outweigh the disadvantages\??/gi,
  /The (pie |bar |line )?(charts?|graphs?|tables?|diagrams?) below shows?/gi,
  /Discuss both (these )?views and give your (own )?opinion\.?/gi, /\b(type|unit|labels|series|name|values|parts|pies|columns|rows|steps|title2?)\b/g];
const unboil = (s) => BOILER.reduce((t, r) => t.replace(r, ' '), String(s || ''));

export function loadIelts() {
  const ctx = vm.createContext({ console });
  vm.runInContext('var window = globalThis;', ctx);
  const files = JSON.parse(readFileSync('src/generated/ielts-files.ts', 'utf8').match(/\[.*\]/)[0]);
  for (const f of files) vm.runInContext(readFileSync(`public/ielts/${f}`, 'utf8'), ctx, { filename: f });
  const POOL = vm.runInContext('window.IELTS_POOL', ctx);
  const items = [];
  for (const [type, list] of Object.entries(POOL)) for (const it of list) {
    const m = /^m([A-Z])_/.exec(it.id);
    const qs = (it.groups || []).flatMap((g) => g.qs.map((q) => [q.q, ...(q.o || [])].join(' '))).join(' \n');
    const chart = it.chart ? unboil(JSON.stringify(it.chart).replace(/[{}\[\]":,]/g, ' ')) : '';
    const title = it.title || it.topic || '';
    const body = [it.text, (it.lines || []).map((l) => l[2]).join(' '), it.setting, unboil(it.prompt), chart, it.card, (it.bullets || []).join(' '), it.last,
      (it.follow || []).join(' '), Array.isArray(it.qs) ? it.qs.join(' ') : '', qs].filter(Boolean).join(' \n');
    let lines = [];
    if (/^isp/.test(type)) lines = [...(it.qs || []), it.card].filter(Boolean);
    if (type === 'it2') lines = [unboil(it.prompt)];
    items.push({ exam: 'IELTS', type, id: it.id, mock: m ? m[1] : null, title, body, lines, long: true });
  }
  return items;
}

/* ---------- similarity ---------- */
function tfidf(items) {
  const df = new Map();
  const tfs = items.map((it) => {
    const tf = new Map();
    for (const w of content(it.title + ' ' + it.title + ' ' + it.body)) tf.set(w, (tf.get(w) || 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) || 0) + 1);
    return tf;
  });
  const N = items.length;
  return tfs.map((tf) => {
    const v = new Map(); let norm = 0;
    for (const [w, c] of tf) { const x = (1 + Math.log(c)) * Math.log(1 + N / df.get(w)); v.set(w, x); norm += x * x; }
    norm = Math.sqrt(norm) || 1;
    for (const [w, x] of v) v.set(w, x / norm);
    return v;
  });
}
const cos = (a, b) => { let s = 0; const [x, y] = a.size < b.size ? [a, b] : [b, a]; for (const [w, v] of x) { const u = y.get(w); if (u) s += v * u; } return s; };
const trigrams = (s) => { const t = tokens(s); const out = new Set(); for (let i = 0; i + 2 < t.length; i++) out.add(t.slice(i, i + 3).join(' ')); return out; };
const overlap = (a, b) => { if (!a.size || !b.size) return 0; let n = 0; for (const x of a) if (b.has(x)) n++; return n / Math.min(a.size, b.size); };
// Shared title words count only if they are rare in this exam's titles ("Coral", "Pidgins"),
// not generic ones that many titles use ("Effect", "Urban", "Origins").
let TITLE_DF = new Map();
const GENERIC_TITLE = new Set(['history', 'research', 'project', 'study', 'science', 'person', 'place', 'origin', 'invention', 'effect', 'early']);
const titleSim = (a, b) => {
  const x = new Set(content(a)), y = new Set(content(b)); if (!x.size || !y.size) return 0;
  let n = 0; for (const w of x) if (y.has(w) && !GENERIC_TITLE.has(w) && (TITLE_DF.get(w) || 0) <= 4) n++; return n / Math.min(x.size, y.size);
};

// Groups of types whose topics can collide (a reading passage and a lecture on the same subject count as overlap).
const FAMILY = { TOEFL: { cw: 'topic', acad: 'topic', ltalk: 'topic', disc: 'topic', daily: 'campus', lconv: 'campus', lann: 'campus', email: 'campus', repeat: 'speak', interview: 'speak', lcr: 'short', bas: 'short' },
  IELTS: { irp: 'topic', irtf: 'topic', irhd: 'topic', irgc: 'topic', irmc: 'topic', il4: 'topic', il3: 'topic', it2: 'opinion', isp3: 'opinion', it1: 'chart', il1: 'everyday', il2: 'everyday', isp1: 'speak', isp2: 'speak' } };

// Types whose title names the subject (for conversations and announcements the title is only the setting, e.g. "Two roommates").
const TITLED = new Set(['cw', 'acad', 'ltalk', 'interview', 'repeat', 'irp', 'irtf', 'irhd', 'irgc', 'irmc', 'il3', 'il4', 'it1', 'isp1', 'isp2', 'isp3']);

export function check(items, near = 0) {
  const exam = items[0].exam;
  const fam = (t) => FAMILY[exam][t] || t;
  TITLE_DF = new Map();
  for (const it of items) if (TITLED.has(it.type)) for (const w of new Set(content(it.title))) TITLE_DF.set(w, (TITLE_DF.get(w) || 0) + 1);
  const vecs = tfidf(items.filter((x) => x.long));
  const vecOf = new Map(items.filter((x) => x.long).map((x, i) => [x, vecs[i]]));
  const lineSets = new Map(items.map((x) => [x, x.lines.map((l) => ({ l, g: trigrams(l), c: new Set(content(l)) }))]));
  const hits = [];
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = items[i], b = items[j];
    if (!a.mock && !b.mock) continue; // training vs training is not part of the rule
    if (a.mock && b.mock && a.mock === b.mock && a.type === b.type && fam(a.type) === 'short') { /* same mock, short lines: still check lines */ }
    const sameFam = fam(a.type) === fam(b.type);
    if (sameFam && a.long && b.long) {
      const d = cos(vecOf.get(a), vecOf.get(b));
      if (near && d >= near && d < LIMITS.doc) hits.push({ kind: 'nah', a, b, score: d });
      if (d >= LIMITS.doc) hits.push({ kind: 'Thema/Text', a, b, score: d });
      const t = TITLED.has(a.type) && TITLED.has(b.type) ? titleSim(a.title, b.title) : 0;
      // a shared rare title word only counts when the texts are also somewhat related ("Penny Press" vs "Printing Press" is not)
      if (t >= LIMITS.title && d >= LIMITS.doc / 2) hits.push({ kind: 'Titel', a, b, score: t });
    }
    if (fam(a.type) !== fam(b.type) && !(a.lines.length && b.lines.length && fam(a.type) === 'speak')) continue;
    for (const x of lineSets.get(a)) for (const y of lineSets.get(b)) {
      if (x.g.size < 3 || y.g.size < 3) continue; // very short lines (greetings) are allowed to repeat
      // half word-sequence overlap, half shared content words: catches the same sentence, not the same sentence pattern
      const s = (overlap(x.g, y.g) + overlap(x.c, y.c)) / 2;
      if (s >= LIMITS.line) { hits.push({ kind: 'Satz', a, b, score: s, la: x.l, lb: y.l }); }
    }
  }
  hits.sort((x, y) => y.score - x.score);
  return hits;
}

/* ---------- report ---------- */
const name = (x) => `${x.mock ? 'Probetest ' + x.mock : 'Training'} · ${x.type}/${x.id}${x.title ? ' „' + x.title.slice(0, 60) + '“' : ''}`;
export function report(items, hits) {
  const exam = items[0].exam;
  const mocks = [...new Set(items.filter((x) => x.mock).map((x) => x.mock))].sort();
  let md = `## ${exam}\n\n${mocks.length} Probetests (${mocks.join(', ')}), ${items.filter((x) => x.mock).length} Probetest-Aufgaben, ${items.filter((x) => !x.mock).length} Trainingsaufgaben.\n\n`;
  md += hits.length ? `**${hits.length} Treffer über den Grenzwerten:**\n\n` + hits.map((h) => `- ${h.kind} ${h.score.toFixed(2)}: ${name(h.a)} ↔ ${name(h.b)}${h.la ? `\n  - „${h.la}“\n  - „${h.lb}“` : ''}`).join('\n') + '\n\n'
    : '**Keine Überschneidungen über den Grenzwerten.**\n\n';
  md += `### Themen der Probetests\n\n`;
  for (const m of mocks) {
    const its = items.filter((x) => x.mock === m && x.title);
    md += `- **${m}:** ${its.map((x) => `${x.type}: ${x.title.replace(/\n/g, ' ').slice(0, 70)}`).join(' · ')}\n`;
  }
  return md + '\n';
}

if (process.argv[1] && process.argv[1].endsWith('overlap-check.mjs')) {
  const out = process.argv.includes('--report') ? process.argv[process.argv.indexOf('--report') + 1] : null;
  let md = `# Überschneidungsprüfung der Probetests\n\nAutomatisch erzeugt mit \`node scripts/overlap-check.mjs --report ${out || '<datei>'}\`. Grenzwerte: Thema/Text ${LIMITS.doc} (TF-IDF-Kosinus der Inhaltswörter), Titel ${LIMITS.title} (gemeinsame Inhaltswörter), Satz ${LIMITS.line} (gemeinsame Drei-Wort-Folgen). Verglichen wird jede Probetest-Aufgabe mit allen anderen Probetest- und Trainingsaufgaben derselben Prüfung.\n\n`;
  let total = 0;
  const near = process.argv.includes('--near') ? +process.argv[process.argv.indexOf('--near') + 1] : 0;
  for (const items of [loadToefl(), loadIelts()]) { const hits = check(items, near); total += hits.length; md += report(items, hits); }
  if (out) { mkdirSync(out.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(out, md); }
  console.log(md.replace(/### Themen[\s\S]*?(?=\n## |$)/g, ''));
  console.log(`${total} hits`);
  process.exitCode = total ? 1 : 0;
}
