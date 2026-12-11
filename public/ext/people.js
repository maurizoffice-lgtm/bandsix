/* Prepvio: drawn speaker portraits and scene sketches (no image files, no external service).
   - Speakers: each voice keeps its gender (buttery/glassy = male, airy/rounded = female), but the
     face, name and background change per task, picked from a stable hash of the task id.
   - Listen and Repeat: a small sketch of the place, chosen from keywords in the scenario title,
     so AI-generated scenarios get a fitting picture too.
   Loaded after the engine and app-ext.js; overrides stageCard and sceneSvg, wraps renderUnit. */
(function(){
  const hash = s => { let x = 2166136261; for (const ch of String(s)) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };

  /* ---------- people ---------- */
  const SKIN = ['#f6d3b8', '#eac096', '#d7a074', '#b97b52', '#8d5a3b', '#6b4430'];
  const HAIR = ['#2b2222', '#4a3226', '#7a4b2a', '#c08a4e', '#e3c27e', '#1d1a24', '#8a8a92'];
  const BG = [['#6b5bff', '#9b8cff'], ['#0f8f86', '#4cc3b5'], ['#ff7a59', '#ffb38a'], ['#2f6bd8', '#7fb0ff'], ['#c2476d', '#f08cab'], ['#3d3a8c', '#7b73d9'], ['#d99a1e', '#f5cf6b'], ['#2c7a4b', '#7cc79a']];
  const SHIRT = ['#1d2040', '#ffffff', '#3b82f6', '#e8533f', '#0f8f86', '#f2b134', '#7c5cff', '#6b7280'];
  const MALE = [
    { n: 'James', skin: 0, hair: 1, style: 'side', shirt: 0, bg: 3, extra: '' },
    { n: 'Omar', skin: 3, hair: 0, style: 'short', shirt: 4, bg: 6, extra: 'beard' },
    { n: 'Kenji', skin: 1, hair: 5, style: 'swept', shirt: 1, bg: 0, extra: 'glasses' },
    { n: 'Lucas', skin: 0, hair: 3, style: 'curly', shirt: 3, bg: 1, extra: '' },
    { n: 'Daniel', skin: 4, hair: 0, style: 'buzz', shirt: 6, bg: 2, extra: 'beard' },
    { n: 'Noah', skin: 2, hair: 2, style: 'side', shirt: 2, bg: 7, extra: 'glasses' },
    { n: 'Liam', skin: 1, hair: 4, style: 'swept', shirt: 7, bg: 4, extra: '' },
    { n: 'Mateo', skin: 2, hair: 0, style: 'curly', shirt: 0, bg: 5, extra: 'stubble' },
  ];
  const FEMALE = [
    { n: 'Emma', skin: 0, hair: 3, style: 'long', shirt: 4, bg: 0, extra: '' },
    { n: 'Aisha', skin: 4, hair: 0, style: 'curlyLong', shirt: 6, bg: 1, extra: '' },
    { n: 'Mei', skin: 1, hair: 5, style: 'bob', shirt: 3, bg: 6, extra: '' },
    { n: 'Sofia', skin: 2, hair: 1, style: 'bun', shirt: 0, bg: 2, extra: 'earrings' },
    { n: 'Priya', skin: 3, hair: 0, style: 'long', shirt: 2, bg: 4, extra: 'glasses' },
    { n: 'Clara', skin: 0, hair: 4, style: 'pony', shirt: 7, bg: 3, extra: '' },
    { n: 'Amara', skin: 5, hair: 0, style: 'afro', shirt: 1, bg: 7, extra: 'earrings' },
    { n: 'Grace', skin: 1, hair: 6, style: 'bob', shirt: 5, bg: 5, extra: 'glasses' },
  ];
  const GENDER = { buttery: 'm', glassy: 'm', airy: 'f', rounded: 'f' };
  const OFFSET = { buttery: 0, airy: 0, glassy: 4, rounded: 4 };

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function hairBack(st, c) {
    switch (st) {
      case 'long': return `<path d="M33 50c0-22 12-32 27-32s27 10 27 32v40c0 6-6 9-12 9H45c-6 0-12-3-12-9z" fill="${c}"/>`;
      case 'curlyLong': return `<g fill="${c}">${[[34, 46], [34, 62], [36, 78], [86, 46], [86, 62], [84, 78], [40, 32], [80, 32], [60, 24], [48, 26], [72, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11"/>`).join('')}<rect x="36" y="40" width="48" height="46"/></g>`;
      case 'afro': return `<g fill="${c}">${[[36, 40], [34, 56], [40, 26], [52, 19], [68, 19], [80, 26], [86, 40], [86, 56], [60, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14"/>`).join('')}</g>`;
      case 'bun': return `<circle cx="60" cy="18" r="10" fill="${c}"/>`;
      case 'pony': return `<path d="M82 38c10 4 12 18 8 34-2 8-8 10-10 6 4-10 4-22-2-30z" fill="${c}"/>`;
      case 'bob': return `<path d="M34 50c0-20 12-30 26-30s26 10 26 30v18c0 4-3 6-6 6H40c-3 0-6-2-6-6z" fill="${c}"/>`;
      default: return '';
    }
  }
  function hairFront(st, c) {
    switch (st) {
      case 'side': return `<path d="M37 46c-1-16 9-25 23-25 15 0 25 8 24 23-6-7-15-10-26-10-8 0-14 4-21 12z" fill="${c}"/>`;
      case 'short': return `<path d="M38 44c0-14 9-21 22-21s22 7 22 21c-5-6-12-8-22-8s-17 2-22 8z" fill="${c}"/>`;
      case 'swept': return `<path d="M37 45c-2-15 8-25 24-25 13 0 23 7 23 20-4-3-8-4-12-4-10 0-20 2-35 9z" fill="${c}"/>`;
      case 'buzz': return `<path d="M39 42c1-12 9-18 21-18s20 6 21 18c-5-4-13-6-21-6s-16 2-21 6z" fill="${c}" opacity=".85"/>`;
      case 'curly': return `<g fill="${c}">${[[42, 36], [50, 28], [60, 25], [70, 28], [78, 36], [46, 31], [74, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`;
      case 'long': return `<path d="M36 50c0-17 10-28 24-28s24 11 24 28c-4-9-10-14-17-16-4 6-14 10-31 16z" fill="${c}"/>`;
      case 'curlyLong': return `<g fill="${c}">${[[44, 34], [54, 29], [66, 29], [76, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`;
      case 'afro': return '';
      case 'bun': return `<path d="M37 46c0-15 10-23 23-23s23 8 23 23c-5-7-13-11-23-11s-18 4-23 11z" fill="${c}"/>`;
      case 'pony': return `<path d="M37 46c0-15 10-23 23-23s23 8 23 23c-7-6-15-9-23-9s-17 3-23 9z" fill="${c}"/>`;
      case 'bob': return `<path d="M36 52c0-18 10-28 24-28s24 10 24 28c-6-10-14-15-24-15s-18 5-24 15z" fill="${c}"/>`;
      default: return '';
    }
  }

  function portrait(p, uid) {
    const skin = SKIN[p.skin], hair = HAIR[p.hair], [b1, b2] = BG[p.bg], shirt = SHIRT[p.shirt];
    const dark = shade(skin, .86), id = 'pv' + uid;
    const pattern = [
      `<circle cx="96" cy="22" r="26" fill="#fff" opacity=".14"/><circle cx="18" cy="96" r="20" fill="#fff" opacity=".1"/>`,
      `<g stroke="#fff" stroke-width="5" opacity=".12">${[0, 16, 32, 48, 64].map(x => `<line x1="${x - 20}" y1="0" x2="${x + 60}" y2="120"/>`).join('')}</g>`,
      `<g fill="#fff" opacity=".16">${[14, 34, 54, 74, 94, 114].flatMap(x => [12, 30].map(y => `<circle cx="${x}" cy="${y}" r="2"/>`)).join('')}</g>`,
      `<path d="M0 84c30-14 60 10 120-8v44H0z" fill="#fff" opacity=".12"/>`,
    ][hash(p.n) % 4];
    const beard = p.extra === 'beard' ? `<path d="M41 58c2 16 9 24 19 24s17-8 19-24c-4 6-10 9-19 9s-15-3-19-9z" fill="${hair}"/>` :
      p.extra === 'stubble' ? `<path d="M42 60c2 14 9 21 18 21s16-7 18-21c-4 5-10 8-18 8s-14-3-18-8z" fill="${hair}" opacity=".35"/>` : '';
    const glasses = p.extra === 'glasses' ? `<g fill="none" stroke="#1d2040" stroke-width="2.2"><rect x="43" y="47" width="14" height="10" rx="4"/><rect x="63" y="47" width="14" height="10" rx="4"/><path d="M57 51h6"/></g>` : '';
    const earrings = p.extra === 'earrings' ? `<circle cx="36" cy="63" r="2.6" fill="#f5cf6b"/><circle cx="84" cy="63" r="2.6" fill="#f5cf6b"/>` : '';
    return `<svg viewBox="0 0 120 120" role="img" aria-label="${p.n}" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></linearGradient></defs>
<rect width="120" height="120" fill="url(#${id})"/>${pattern}
${hairBack(p.style, hair)}
<path d="M22 120c2-22 18-32 38-32s36 10 38 32z" fill="${shirt}"/>
<path d="M50 88l10 12 10-12" fill="none" stroke="${shade(shirt === '#ffffff' ? '#c9cbe0' : shirt, .8)}" stroke-width="3"/>
<rect x="52" y="70" width="16" height="20" rx="6" fill="${dark}"/>
<circle cx="37" cy="54" r="5" fill="${dark}"/><circle cx="83" cy="54" r="5" fill="${dark}"/>
<ellipse cx="60" cy="52" rx="23" ry="27" fill="${skin}"/>
${beard}
<g fill="#2a2030"><ellipse cx="50" cy="52" rx="2.6" ry="3.2"/><ellipse cx="70" cy="52" rx="2.6" ry="3.2"/></g>
<g stroke="${shade(hair, .9)}" stroke-width="2.4" stroke-linecap="round"><path d="M45 44q5-3 10 0"/><path d="M65 44q5-3 10 0"/></g>
<path d="M60 55q-3 7 0 8" fill="none" stroke="${shade(skin, .72)}" stroke-width="2" stroke-linecap="round"/>
<path d="M52 67q8 6 16 0" fill="none" stroke="#8a3b3b" stroke-width="2.6" stroke-linecap="round"/>
<g fill="#ff8a8a" opacity=".22"><circle cx="45" cy="61" r="4"/><circle cx="75" cy="61" r="4"/></g>
${hairFront(p.style, hair)}${glasses}${earrings}
</svg>`;
  }

  let SEED = 'start';
  function personOf(voice, seed) {
    const list = GENDER[voice] === 'f' ? FEMALE : MALE;
    return list[(hash(seed == null ? SEED : seed) + (OFFSET[voice] || 0)) % list.length];
  }
  window.PREPVIO_PEOPLE = { personOf, portrait, setSeed: s => { SEED = String(s); } };

  /* The engine reads VOICE_PERSON[v].n for names; make it follow the current task. */
  Object.keys(VOICE_PERSON).forEach(v => {
    const c = VOICE_PERSON[v].c;
    Object.defineProperty(VOICE_PERSON, v, { configurable: true, enumerable: true, get: () => ({ n: personOf(v).n, c }) });
  });

  let uid = 0;
  stageCard = function (voices, label, sub) {
    const avs = voices.map(v => { const p = personOf(v); return h('div', { class: 'av av-art', 'data-v': v, title: p.n, svg: portrait(p, ++uid) }); });
    const wave = h('div', { class: 'wave' }, Array.from({ length: 22 }, () => h('i')));
    const status = h('div', { class: 'small muted' }, 'Bereit');
    const card = h('div', { class: 'stagecard' }, h('div', { class: 'avatars' }, avs), h('div', { style: 'min-width:0' }, h('div', { class: 'eyebrow' }, label), h('div', { style: 'font-weight:600' }, sub), wave, status));
    return { card, set(state, vIdx) { wave.classList.toggle('on', state === 'speaking'); avs.forEach((a, i) => a.classList.toggle('talk', state === 'speaking' && i === vIdx)); }, status };
  };

  const prevRenderUnit = renderUnit;
  renderUnit = function () {
    try { const u = RUN && RUN.secs[RUN.si] && RUN.secs[RUN.si].units[RUN.ui]; if (u) SEED = u.type + ':' + u.id; } catch (e) {}
    return prevRenderUnit.apply(this, arguments);
  };

  /* ---------- scenes ---------- */
  const W = 280, H = 180;
  const room = (wall, floor) => `<rect width="${W}" height="${H}" fill="${wall}"/><rect y="128" width="${W}" height="52" fill="${floor}"/><rect y="126" width="${W}" height="4" fill="${shade(floor, .85)}"/>`;
  const outside = (sky, ground) => `<rect width="${W}" height="${H}" fill="${sky}"/><circle cx="236" cy="34" r="16" fill="#ffe9a8"/><rect y="138" width="${W}" height="42" fill="${ground}"/>`;
  const cloud = (x, y) => `<g fill="#fff" opacity=".9"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x + 11}" cy="${y - 4}" r="11"/><circle cx="${x + 23}" cy="${y}" r="8"/><rect x="${x}" y="${y}" width="23" height="8"/></g>`;
  const fig = (x, col, skin = '#e0ad84', s = 1) => `<g transform="translate(${x} 0) scale(${s})" transform-origin="0 150"><circle cx="0" cy="${92}" r="9" fill="${skin}"/><path d="M-12 150v-30c0-10 6-17 12-17s12 7 12 17v30z" fill="${col}"/></g>`;
  const counter = (x, w, col) => `<rect x="${x}" y="104" width="${w}" height="34" rx="4" fill="${col}"/><rect x="${x - 4}" y="100" width="${w + 8}" height="7" rx="3" fill="${shade(col, .8)}"/>`;
  const sign = (x, y, w, col, txt) => `<rect x="${x}" y="${y}" width="${w}" height="18" rx="4" fill="${col}"/><g fill="#fff" opacity=".9">${Array.from({ length: txt }, (_, i) => `<rect x="${x + 8 + i * 10}" y="${y + 7}" width="7" height="4" rx="2"/>`).join('')}</g>`;
  const tree = (x, y, s = 1, c = '#4fae6f') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="0" width="6" height="22" fill="#8a5a3b"/><circle cx="0" cy="-6" r="16" fill="${c}"/><circle cx="-10" cy="2" r="10" fill="${shade(c, .9)}"/><circle cx="10" cy="2" r="10" fill="${shade(c, 1.08)}"/></g>`;

  const SCENES = {
    museum: () => room('#efe6d8', '#cdb79a') + `<g fill="#d9cbb5"><rect x="20" y="20" width="240" height="12"/>${[34, 84, 182, 232].map(x => `<rect x="${x}" y="32" width="14" height="96"/>`).join('')}</g>` +
      `<g fill="none" stroke="#8b7b66" stroke-width="5" stroke-linecap="round"><path d="M110 112q20-40 60-34 18 3 26 18"/><path d="M118 112v18M136 104v24M166 96v32M186 104v24"/><path d="M196 96q12-6 18 4"/></g><circle cx="218" cy="102" r="6" fill="#8b7b66"/>` +
      `<rect x="100" y="128" width="110" height="6" fill="#a8937a"/>` + fig(62, '#6b5bff', '#d7a074'),
    zoo: () => outside('#bfe6ff', '#9bd17b') + cloud(30, 30) + tree(38, 112, 1.1) + tree(250, 118, .9) +
      `<g fill="#f2c14e"><rect x="140" y="48" width="12" height="70" rx="5" transform="rotate(8 146 80)"/><ellipse cx="170" cy="112" rx="34" ry="18"/><rect x="146" y="118" width="7" height="26"/><rect x="160" y="120" width="7" height="24"/><rect x="178" y="120" width="7" height="24"/><rect x="192" y="118" width="7" height="26"/><ellipse cx="140" cy="46" rx="12" ry="8"/></g>` +
      `<g fill="#a0672e"><circle cx="160" cy="106" r="4"/><circle cx="176" cy="114" r="5"/><circle cx="188" cy="104" r="4"/><circle cx="150" cy="70" r="3"/></g><circle cx="134" cy="44" r="2" fill="#2a2030"/>` +
      `<g stroke="#8a6a4a" stroke-width="4">${[20, 50, 80, 110, 220, 250].map(x => `<line x1="${x}" y1="130" x2="${x}" y2="160"/>`).join('')}<line x1="10" y1="140" x2="270" y2="140"/></g>`,
    aquarium: () => room('#103a5c', '#0b2a44') + `<rect x="30" y="22" width="220" height="104" rx="12" fill="#2a8fd0"/><rect x="30" y="22" width="220" height="104" rx="12" fill="none" stroke="#0b2a44" stroke-width="6"/>` +
      `<g fill="#ffb347"><path d="M90 66q16-12 30 0-14 12-30 0z"/><path d="M90 66l-10-8v16z"/></g><g fill="#ff6f91"><path d="M170 92q12-9 24 0-12 9-24 0z"/><path d="M194 92l8-6v12z"/></g><g fill="#ffe066"><path d="M140 48q9-7 18 0-9 7-18 0z"/></g>` +
      `<g fill="#3fbf7f"><path d="M50 126q-6-26 4-44 2 20 6 44z"/><path d="M214 126q8-24-2-40 0 18-6 40z"/></g><g fill="#fff" opacity=".6"><circle cx="120" cy="40" r="3"/><circle cx="126" cy="32" r="2"/><circle cx="200" cy="54" r="3"/></g>` + fig(72, '#ff7a59', '#eac096', .9) + fig(206, '#7c5cff', '#8d5a3b', .9),
    garden: () => outside('#d4f0ff', '#8fcf7a') + cloud(40, 28) + `<path d="M90 130V80q50-50 100 0v50z" fill="#e9fbff" stroke="#7fb8c9" stroke-width="3"/><g stroke="#7fb8c9" stroke-width="2"><line x1="140" y1="45" x2="140" y2="130"/><line x1="115" y1="58" x2="115" y2="130"/><line x1="165" y1="58" x2="165" y2="130"/><line x1="90" y1="100" x2="190" y2="100"/></g>` +
      tree(120, 110, .7, '#3f9f5f') + tree(160, 112, .6, '#5bbf6f') + `<g>${[[30, 140, '#ff6f91'], [46, 146, '#ffd166'], [222, 142, '#c084fc'], [240, 148, '#ff6f91'], [256, 140, '#ffd166']].map(([x, y, c]) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 16}" stroke="#3f9f5f" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('')}</g>`,
    library: () => room('#f5ecdf', '#b98d63') + `<g>${[16, 98, 180].map(x => `<rect x="${x}" y="24" width="76" height="104" fill="#8a5a3b"/>` + [30, 62, 94].map(y => `<rect x="${x + 4}" y="${y + 22}" width="68" height="4" fill="#6b4430"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${x + 6 + i * 8}" y="${y}" width="6" height="22" fill="${['#e8533f', '#2f6bd8', '#f2b134', '#0f8f86', '#7c5cff', '#c2476d'][(i + y) % 6]}"/>`).join('')).join('')).join('')}</g>` + counter(70, 140, '#d9c2a3') + fig(140, '#2f6bd8', '#f6d3b8'),
    lab: () => room('#e8f4f8', '#c7d6dd') + `<rect x="20" y="96" width="240" height="40" fill="#f9fbfc" stroke="#b9c9d0" stroke-width="2"/>` +
      `<g><path d="M60 54h14v18l12 22H48l12-22z" fill="#c9f2e3" stroke="#5aa58a" stroke-width="2"/><path d="M52 86h30l4 8H48z" fill="#3fbf7f"/><rect x="104" y="60" width="10" height="36" rx="4" fill="#ffe0e9" stroke="#c2476d" stroke-width="2"/><rect x="104" y="80" width="10" height="16" fill="#ff6f91"/><rect x="120" y="66" width="10" height="30" rx="4" fill="#e0e7ff" stroke="#6b5bff" stroke-width="2"/><rect x="120" y="82" width="10" height="14" fill="#7c5cff"/></g>` +
      `<g fill="#3d4b6b"><rect x="182" y="88" width="40" height="8" rx="2"/><rect x="198" y="52" width="8" height="36"/><rect x="192" y="44" width="22" height="12" rx="3" transform="rotate(-20 203 50)"/><circle cx="214" cy="72" r="6"/></g>` + fig(150, '#ffffff', '#eac096'),
    computer: () => room('#eef0ff', '#c9cce6') + `<rect x="30" y="100" width="220" height="10" rx="3" fill="#8a8fb8"/><g>${[60, 140].map(x => `<rect x="${x}" y="48" width="70" height="46" rx="5" fill="#1d2040"/><rect x="${x + 5}" y="53" width="60" height="34" rx="2" fill="#6b8cff"/><rect x="${x + 30}" y="94" width="10" height="6" fill="#1d2040"/><g fill="#fff" opacity=".7"><rect x="${x + 10}" y="60" width="30" height="4"/><rect x="${x + 10}" y="68" width="44" height="4"/><rect x="${x + 10}" y="76" width="22" height="4"/></g>`).join('')}</g>` + sign(214, 30, 50, '#ff7a59', 4) + fig(236, '#0f8f86', '#b97b52'),
    desk: () => room('#f4efe7', '#c9b8a0') + `<rect x="80" y="26" width="120" height="44" rx="6" fill="#ffffff" stroke="#d9cbb5" stroke-width="2"/>` + sign(100, 36, 80, '#6b5bff', 6) + fig(140, '#1d2040', '#d7a074') + counter(60, 160, '#8a6a4a') + `<circle cx="96" cy="96" r="7" fill="#f2b134"/><rect x="92" y="96" width="8" height="4" fill="#d99a1e"/><rect x="170" y="90" width="22" height="10" rx="2" fill="#fff"/>` + tree(30, 112, .7, '#4fae6f'),
    hotel: () => room('#f2ecf7', '#b8a6c9') + `<rect x="190" y="22" width="70" height="60" rx="4" fill="#8a6a4a"/><g fill="#f5cf6b">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${204 + (i % 3) * 20}" cy="${36 + Math.floor(i / 3) * 24}" r="4"/><rect x="${202 + (i % 3) * 20}" y="${40 + Math.floor(i / 3) * 24}" width="4" height="10"/>`).join('')}</g>` + fig(110, '#c2476d', '#eac096') + counter(50, 150, '#5b4a7a') + `<circle cx="80" cy="96" r="8" fill="#f2b134"/><rect x="75" y="96" width="10" height="4" fill="#d99a1e"/>` + `<g><rect x="226" y="118" width="22" height="28" rx="4" fill="#e8533f"/><rect x="232" y="112" width="10" height="7" rx="2" fill="none" stroke="#a83a2c" stroke-width="2"/></g>`,
    health: () => room('#eaf7f4', '#bfe0d8') + `<rect x="110" y="20" width="60" height="44" rx="8" fill="#fff"/><rect x="134" y="28" width="12" height="28" fill="#e8533f"/><rect x="126" y="36" width="28" height="12" fill="#e8533f"/>` +
      `<rect x="180" y="104" width="80" height="12" rx="4" fill="#ffffff" stroke="#9cc9bd" stroke-width="2"/><rect x="186" y="116" width="4" height="22" fill="#9cc9bd"/><rect x="250" y="116" width="4" height="22" fill="#9cc9bd"/><rect x="184" y="96" width="24" height="10" rx="4" fill="#cde9ff"/>` + fig(70, '#ffffff', '#f6d3b8') + `<circle cx="70" cy="114" r="5" fill="none" stroke="#0f8f86" stroke-width="2"/>`,
    station: () => room('#dfe7f2', '#9aa7b8') + `<rect x="0" y="62" width="280" height="62" fill="#e8533f"/><rect x="0" y="62" width="280" height="8" fill="#a83a2c"/><g fill="#cfe6ff">${[16, 76, 136, 196, 256].map(x => `<rect x="${x}" y="76" width="44" height="26" rx="4"/>`).join('')}</g><rect x="0" y="110" width="280" height="6" fill="#ffd166"/>` +
      `<circle cx="140" cy="30" r="16" fill="#fff" stroke="#1d2040" stroke-width="3"/><path d="M140 30V20M140 30l7 4" stroke="#1d2040" stroke-width="2.5" stroke-linecap="round"/>` + fig(60, '#2f6bd8', '#eac096') + fig(214, '#0f8f86', '#8d5a3b'),
    bus: () => outside('#cfe9ff', '#a8b3bd') + `<g fill="#b9c6d6">${[[10, 70, 30, 70], [44, 50, 26, 90], [74, 84, 34, 56], [200, 60, 30, 80], [234, 80, 40, 60]].map(([x, y, w, hh]) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}"/>`).join('')}</g>` + cloud(110, 30) +
      `<rect x="60" y="78" width="170" height="60" rx="12" fill="#f2b134"/><g fill="#cfe6ff">${[72, 104, 136, 168].map(x => `<rect x="${x}" y="88" width="26" height="20" rx="3"/>`).join('')}</g><rect x="200" y="88" width="22" height="36" rx="3" fill="#e9f3ff"/><circle cx="92" cy="140" r="11" fill="#1d2040"/><circle cx="196" cy="140" r="11" fill="#1d2040"/><circle cx="92" cy="140" r="4" fill="#ccc"/><circle cx="196" cy="140" r="4" fill="#ccc"/>`,
    airport: () => room('#e6eefc', '#b4c0d8') + `<rect x="16" y="20" width="150" height="80" rx="6" fill="#a9d4ff"/>` + cloud(40, 50) + `<g fill="#fff"><path d="M60 72l70-10 14 4-14 6-70 4z"/><path d="M100 64l-14-18h8l22 16z"/><path d="M98 72l-10 14h8l18-14z"/></g>` +
      `<rect x="184" y="22" width="80" height="50" rx="4" fill="#1d2040"/><g fill="#f5cf6b">${[30, 42, 54].map(y => `<rect x="190" y="${y}" width="34" height="5"/><rect x="232" y="${y}" width="24" height="5" fill="#7cc79a"/>`).join('')}</g>` + counter(170, 100, '#6b7280') + fig(220, '#2f6bd8', '#f6d3b8') + `<rect x="120" y="112" width="26" height="32" rx="4" fill="#7c5cff"/><rect x="128" y="104" width="10" height="9" rx="2" fill="none" stroke="#4b3bb0" stroke-width="2"/>`,
    bike: () => outside('#d8f1ff', '#c4d9a8') + cloud(30, 30) + tree(250, 112, .9) + `<rect x="20" y="70" width="120" height="68" fill="#ffffff" stroke="#d1d5db" stroke-width="2"/>` + sign(40, 78, 80, '#0f8f86', 6) +
      [[170, '#e8533f'], [214, '#2f6bd8']].map(([x, c]) => `<g fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"><circle cx="${x - 16}" cy="140" r="13"/><circle cx="${x + 16}" cy="140" r="13"/><path d="M${x - 16} 140l10-20h18l4 20M${x - 6} 120l-4-8h-6M${x + 12} 120l2-8h6"/></g>`).join(''),
    car: () => outside('#dbeeff', '#a8b3bd') + `<rect x="20" y="62" width="110" height="76" fill="#fff" stroke="#d1d5db" stroke-width="2"/>` + sign(36, 72, 78, '#e8533f', 6) + `<rect x="50" y="100" width="50" height="38" fill="#cfe6ff"/>` +
      `<g><path d="M150 132v-16q6-20 30-22h40q20 2 30 22v16z" fill="#2f6bd8"/><path d="M172 98h48l10 16h-68z" fill="#cfe6ff"/><circle cx="174" cy="136" r="11" fill="#1d2040"/><circle cx="234" cy="136" r="11" fill="#1d2040"/><circle cx="174" cy="136" r="4" fill="#ccc"/><circle cx="234" cy="136" r="4" fill="#ccc"/></g>`,
    market: () => outside('#fff1d6', '#d9c6a0') + `<g>${Array.from({ length: 8 }, (_, i) => `<path d="M${30 + i * 28} 40h28v18q-14 10-28 0z" fill="${i % 2 ? '#ffffff' : '#e8533f'}"/>`).join('')}</g><rect x="34" y="58" width="6" height="80" fill="#8a5a3b"/><rect x="240" y="58" width="6" height="80" fill="#8a5a3b"/>` +
      `<rect x="40" y="104" width="200" height="34" fill="#a0672e"/><g>${[[64, '#e8533f'], [84, '#ff8c42'], [104, '#7cc79a'], [168, '#ffd166'], [188, '#c084fc'], [208, '#e8533f']].map(([x, c]) => `<circle cx="${x}" cy="98" r="9" fill="${c}"/>`).join('')}</g>` + fig(140, '#0f8f86', '#d7a074', .9),
    kitchen: () => room('#fff6ee', '#d9c2a3') + `<g fill="#ffffff" stroke="#e5d5c0" stroke-width="2">${[20, 80, 200].map(x => `<rect x="${x}" y="22" width="56" height="34" rx="4"/>`).join('')}</g>` + `<rect x="20" y="98" width="240" height="40" fill="#e5e7eb"/><rect x="100" y="90" width="80" height="10" fill="#374151"/>` +
      `<path d="M112 72h34v18h-34z" fill="#9ca3af"/><rect x="106" y="70" width="46" height="5" rx="2" fill="#6b7280"/><g fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"><path d="M122 62q-4-6 0-12M134 62q-4-6 0-12"/></g>` + fig(220, '#ffffff', '#eac096') + `<path d="M210 80q10-14 20 0z" fill="#fff" stroke="#d1d5db"/>`,
    cafe: () => room('#f6ede2', '#b98d63') + `<rect x="30" y="24" width="90" height="56" rx="6" fill="#1d2040"/><g fill="#f5cf6b">${[34, 46, 58].map(y => `<rect x="40" y="${y}" width="44" height="5"/><rect x="92" y="${y}" width="18" height="5"/>`).join('')}</g>` + counter(130, 130, '#6b4430') + `<g><rect x="160" y="84" width="16" height="16" rx="3" fill="#fff"/><path d="M176 88q8 4 0 8" fill="none" stroke="#fff" stroke-width="2"/></g>` + fig(212, '#1d2040', '#f6d3b8'),
    theater: () => room('#3a1d3f', '#5b2a4f') + `<path d="M0 0h70q-10 60 6 128H0z" fill="#c2364d"/><path d="M280 0h-70q10 60-6 128h76z" fill="#c2364d"/><rect x="0" y="0" width="280" height="16" fill="#9b1f36"/>` +
      `<rect x="80" y="40" width="120" height="72" rx="4" fill="#ffe7b0" opacity=".25"/>` + `<g transform="rotate(-10 140 110)"><rect x="104" y="96" width="72" height="30" rx="4" fill="#f5cf6b"/><circle cx="104" cy="111" r="6" fill="#5b2a4f"/><circle cx="176" cy="111" r="6" fill="#5b2a4f"/><g fill="#a0672e">${[118, 130, 142, 154].map(x => `<rect x="${x}" y="106" width="8" height="4"/>`).join('')}</g></g>`,
    gym: () => room('#eef2f7', '#94a3b8') + `<path d="M150 14h110v114H150z" fill="#d6c3a8"/><g>${[[170, 30, '#e8533f'], [200, 52, '#2f6bd8'], [232, 34, '#f2b134'], [180, 78, '#0f8f86'], [222, 92, '#7c5cff'], [246, 66, '#e8533f'], [196, 108, '#f2b134']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="${c}"/>`).join('')}</g>` +
      `<line x1="210" y1="0" x2="210" y2="60" stroke="#1d2040" stroke-width="2"/>` + counter(30, 90, '#334155') + fig(76, '#ff7a59', '#b97b52'),
    recycling: () => outside('#dff5e6', '#9fcf8f') + cloud(30, 30) + [[50, '#2f6bd8'], [110, '#f2b134'], [170, '#3fbf7f'], [230, '#6b7280']].map(([x, c]) => `<rect x="${x - 24}" y="84" width="48" height="56" rx="5" fill="${c}"/><rect x="${x - 27}" y="78" width="54" height="9" rx="3" fill="${shade(c, .8)}"/><path d="M${x - 8} 108l8-12 8 12M${x + 8} 116h-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join(''),
    conference: () => room('#eef0ff', '#b9bde0') + `<rect x="60" y="18" width="160" height="80" rx="6" fill="#ffffff" stroke="#c7cbe8" stroke-width="2"/><g fill="#6b5bff"><rect x="80" y="60" width="16" height="24"/><rect x="104" y="48" width="16" height="36"/><rect x="128" y="36" width="16" height="48"/></g><g fill="#ff7a59"><rect x="160" y="44" width="40" height="6" rx="3"/><rect x="160" y="56" width="30" height="6" rx="3"/></g>` +
      counter(200, 56, '#3d3a8c') + fig(228, '#c2476d', '#eac096', .9) + `<g>${[40, 70, 100, 130, 160].map(x => `<circle cx="${x}" cy="128" r="8" fill="#1d2040" opacity=".8"/><rect x="${x - 10}" y="134" width="20" height="16" rx="6" fill="#1d2040" opacity=".8"/>`).join('')}</g>`,
    campus: () => outside('#d6ecff', '#8fcf7a') + cloud(26, 34) + `<rect x="70" y="60" width="140" height="78" fill="#e8d8c4"/><path d="M60 62l80-30 80 30z" fill="#b5523b"/><rect x="128" y="18" width="24" height="44" fill="#e8d8c4"/><circle cx="140" cy="34" r="7" fill="#fff" stroke="#1d2040" stroke-width="2"/>` +
      `<g fill="#8fb3d9">${[84, 112, 156, 184].map(x => `<rect x="${x}" y="76" width="16" height="22" rx="8"/>`).join('')}</g><rect x="130" y="108" width="20" height="30" rx="10" fill="#8a5a3b"/>` + tree(36, 116, .9) + tree(246, 116, 1),
    shop: () => room('#fff4f0', '#d9b8a8') + `<g>${[16, 98].map(x => `<rect x="${x}" y="24" width="76" height="104" fill="#ffffff" stroke="#e5cfc4" stroke-width="2"/>` + [44, 80, 116].map(y => `<rect x="${x}" y="${y}" width="76" height="3" fill="#e5cfc4"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${x + 6 + i * 11}" y="${y - 18}" width="9" height="18" fill="${['#e8533f', '#2f6bd8', '#f2b134', '#0f8f86', '#7c5cff', '#c2476d'][(i + y) % 6]}"/>`).join('')).join('')).join('')}</g>` + counter(186, 80, '#c2476d') + fig(226, '#1d2040', '#f6d3b8'),
    city: () => outside('#dbeeff', '#b8c4d0') + cloud(40, 30) + cloud(170, 24) + `<g>${[[20, 60, 40, '#9aa7c7'], [66, 40, 50, '#7f8db3'], [122, 70, 36, '#a9b6d4'], [164, 50, 46, '#8794bb'], [216, 76, 44, '#9aa7c7']].map(([x, y, w, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${138 - y}" fill="${c}"/>` + Array.from({ length: Math.floor((138 - y) / 16) }, (_, r) => `<rect x="${x + 8}" y="${y + 8 + r * 16}" width="${w - 16}" height="6" fill="#e9f1ff" opacity=".7"/>`).join('')).join('')}</g>`,
  };
  const KEYS = [
    [/museum|exhibit|gallery|fossil|history tour/i, 'museum'], [/\bzoo\b|wildlife|animal|safari/i, 'zoo'], [/aquarium|ocean|marine|sea life/i, 'aquarium'],
    [/garden|botanical|greenhouse|park\b|nature/i, 'garden'], [/computer|it help|helpdesk|tech|printer|wifi/i, 'computer'],
    [/\blab\b|laborator|chemistry|biology/i, 'lab'], [/health|clinic|doctor|hospital|pharmacy|dental|medical/i, 'health'],
    [/train|station|railway|metro|subway/i, 'station'], [/\bbus\b|city tour|sightseeing|shuttle/i, 'bus'], [/airport|flight|check-in|boarding|airline/i, 'airport'],
    [/bike|bicycle|cycl/i, 'bike'], [/\bcar\b|rental car|car rental|parking|garage/i, 'car'], [/market|farm|grocery|stall|food truck/i, 'market'],
    [/cooking|kitchen|chef|bakery|restaurant/i, 'kitchen'], [/caf[eé]|coffee|canteen|dining/i, 'cafe'], [/theat|cinema|concert|box office|opera|stage|ticket/i, 'theater'],
    [/gym|climb|fitness|sport|pool|swim|yoga/i, 'gym'], [/recycl|waste|environment|compost/i, 'recycling'], [/library|archive/i, 'library'],
    [/book ?store|book ?shop|gift shop|store\b|shop\b|boutique/i, 'shop'], [/conference|lecture|seminar|workshop|orientation session|presentation/i, 'conference'],
    [/hotel|hostel|reception|inn\b/i, 'hotel'], [/campus|welcome|university|college|student|housing|registrar|admissions/i, 'campus'],
    [/desk|office|front|registration|information|visitor|counter|center|centre/i, 'desk'],
  ];
  function sceneKind(title) { for (const [re, k] of KEYS) if (re.test(title || '')) return k; return 'city'; }
  /* Desks and offices on campus look better as a counter than as the campus building. */
  function pickScene(item) {
    const t = (item && (item.scene || '')) + ' ' + (item && item.desc || '');
    const byTitle = sceneKind(item && item.scene);
    return byTitle !== 'city' ? byTitle : sceneKind(t);
  }
  function sceneArt(item) {
    const k = pickScene(item);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Szene: ${String(item && item.scene || '').replace(/[<>"&]/g, '')}" xmlns="http://www.w3.org/2000/svg">${(SCENES[k] || SCENES.city)()}</svg>`;
  }
  window.PREPVIO_PEOPLE.sceneArt = sceneArt; window.PREPVIO_PEOPLE.sceneKind = pickScene;

  /* The engine calls sceneSvg(item.id); look the item up to read its scenario title. */
  sceneSvg = function (id) {
    let item = null;
    try { item = byId('repeat', id); } catch (e) {}
    return sceneArt(item || { scene: '' });
  };
})();
