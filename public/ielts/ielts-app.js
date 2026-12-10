/* Prepvio IELTS Academic trainer.
   A self-contained app (own storage prefix "ielts.") that uses the same page shell and design
   as the TOEFL trainer. Content files call IELTS_ADD(type, items) before this script runs.
   All practice material is original; IELTS is a trademark of the IELTS partners. */
(function(){
'use strict';
const APP = document.getElementById('app');
const BAR = document.getElementById('barInner');
const PBAR = document.getElementById('pbar');
const TABBAR = document.getElementById('tabbar');
const POOL = window.IELTS_POOL || {};

/* ---------- small helpers ---------- */
function h(tag, attrs, ...kids){
  const el = document.createElement(tag);
  if (attrs) for (const [k,v] of Object.entries(attrs)){
    if (v==null || v===false) continue;
    if (k==='class') el.className = v;
    else if (k==='svg') el.innerHTML = v; /* static icon markup from this file only */
    else if (k.startsWith('on') && typeof v==='function') el.addEventListener(k.slice(2), v);
    else if (k==='value') el.value = v;
    else el.setAttribute(k, v===true ? '' : v);
  }
  for (const c of kids.flat(Infinity)){ if (c==null || c===false) continue; el.append(c instanceof Node ? c : document.createTextNode(String(c))); }
  return el;
}
function toast(msg){ const t=document.getElementById('toast'); if (!t) return; t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>t.hidden=true, 3200); }
const store = {
  get(k, d){ try{ const v=localStorage.getItem('ielts.'+k); return v==null? d : JSON.parse(v);}catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('ielts.'+k, JSON.stringify(v)); }catch(e){} }
};
const SETTINGS = Object.assign({rate:1, accent:'mix'}, store.get('settings', {}));
const saveSettings = () => store.set('settings', SETTINGS);
function hash(s){ let x=2166136261; for (let i=0;i<s.length;i++){ x^=s.charCodeAt(i); x=Math.imul(x,16777619); } return x>>>0; }
function shuffledIdx(n, seed){ const a=[...Array(n).keys()]; let s=hash(seed)||1; for (let i=n-1;i>0;i--){ s=Math.imul(s^(s>>>15),2246822507)>>>0; const j=s%(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const words = s => String(s||'').trim().split(/\s+/).filter(Boolean).length;
const fmtTime = s => { s=Math.max(0,Math.round(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
/* What the IELTS pass opens comes from the account (server: functions/_lib/passes.ts). */
const PASS = () => (window.prepvioAccount && window.prepvioAccount.pass && window.prepvioAccount.pass('ielts')) || {active:false, mocks:0};
const unlocked = () => !!PASS().active;
const fmtBand = b => b==null ? '–' : (Math.round(b*2)/2).toFixed(1).replace('.',',');

/* ---------- structure ---------- */
const IC = {
  reading:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2z"/><path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/></svg>',
  listening:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></svg>',
  writing:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  speaking:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg>'
};
const SEC = {
  reading:{name:'Reading', de:'Lesen', time:60*60, exam:'40 Fragen · 60 Min · 3 Texte', text:'Drei lange Sachtexte mit je 13 bis 14 Fragen. Du findest Informationen, erkennst die Meinung des Autors, ordnest Überschriften zu und füllst Lücken mit Wörtern aus dem Text.', tip:'Plane 20 Minuten pro Text. Text 3 ist meist der schwerste. Es gibt keine Extrazeit zum Übertragen.'},
  listening:{name:'Listening', de:'Hören', time:40*60, exam:'40 Fragen · ca. 30 Min · 4 Teile', text:'Vier Aufnahmen, jede nur einmal: ein Alltagsgespräch, ein Alltagsmonolog, ein Gespräch an der Uni und eine Vorlesung. Du beantwortest die Fragen während du hörst.', tip:'Lies die Fragen vorher. Achte auf Korrekturen („Dienstag … nein, Donnerstag“) und schreib Namen und Zahlen exakt.'},
  writing:{name:'Writing', de:'Schreiben', time:60*60, exam:'2 Aufgaben · 60 Min', text:'Task 1: eine Grafik, Tabelle oder einen Prozess in mindestens 150 Wörtern beschreiben. Task 2: ein Essay mit mindestens 250 Wörtern. Task 2 zählt doppelt.', tip:'Etwa 20 Minuten für Task 1, 40 für Task 2. In Task 1 nie den Überblick (Overview) vergessen.'},
  speaking:{name:'Speaking', de:'Sprechen', time:0, exam:'3 Teile · 11 bis 14 Min', text:'Teil 1: Fragen zu dir und Alltagsthemen. Teil 2: eine Themenkarte, 1 Minute Vorbereitung, bis zu 2 Minuten sprechen. Teil 3: eine Diskussion zum Thema aus Teil 2.', tip:'Antworte in Teil 1 mit zwei, drei Sätzen. Sprich in Teil 2 die vollen zwei Minuten. In Teil 3 begründen und Beispiele geben.'}
};
const SECS = ['reading','listening','writing','speaking'];
const TYPES = {
  irtf:{sec:'reading', name:'True / False / Not Given', de:'Ein Text mit Aussagen, die du als TRUE, FALSE oder NOT GIVEN einordnest (oder YES, NO, NOT GIVEN bei Meinungen).', trains:'Den Unterschied zwischen „steht das Gegenteil da“ und „steht gar nicht da“. Die häufigste Fehlerquelle im Test.'},
  irhd:{sec:'reading', name:'Matching Headings', de:'Ein Text mit Absätzen A, B, C … Du ordnest jedem Absatz die passende Überschrift zu. Es gibt mehr Überschriften als Absätze.', trains:'Die Hauptidee eines Absatzes erkennen statt einzelne Wörter zu vergleichen.'},
  irgc:{sec:'reading', name:'Completion und Short Answer', de:'Zusammenfassung, Notizen, Sätze oder Kurzantworten mit Wörtern aus dem Text ergänzen. Das Wortlimit zählt.', trains:'Gezielt suchen, Wortlimit einhalten und Wörter exakt übernehmen.'},
  irmc:{sec:'reading', name:'Multiple Choice und Matching', de:'Multiple Choice, Aussagen Personen oder Theorien zuordnen und Satzenden ergänzen.', trains:'Umschreibungen (Paraphrasen) erkennen und Fallen mit Wörtern aus dem Text vermeiden.'},
  irp:{sec:'reading', name:'Ganze Passage', de:'Ein langer Text (750 bis 900 Wörter) mit 13 Fragen aus verschiedenen Aufgabentypen, wie im echten Test.', trains:'Zeiteinteilung über einen ganzen Text: rund 20 Minuten für 13 Fragen.'},
  il1:{sec:'listening', name:'Part 1 · Alltagsgespräch', de:'Zwei Personen, z. B. eine Buchung oder Anfrage. Meist Formulare oder Notizen ausfüllen.', trains:'Namen, Zahlen, Daten und Adressen exakt mitschreiben, Korrekturen im Gespräch bemerken.'},
  il2:{sec:'listening', name:'Part 2 · Monolog Alltag', de:'Eine Person spricht, z. B. eine Führung oder eine Einweisung. Multiple Choice und Zuordnung.', trains:'Einem längeren Vortrag folgen und Informationen den richtigen Orten oder Angeboten zuordnen.'},
  il3:{sec:'listening', name:'Part 3 · Gespräch an der Uni', de:'Studierende und Tutor sprechen über ein Projekt oder eine Hausarbeit.', trains:'Meinungen, Zustimmung und Ablehnung mehrerer Sprecher auseinanderhalten.'},
  il4:{sec:'listening', name:'Part 4 · Vorlesung', de:'Ein akademischer Vortrag ohne Unterbrechung. Meist Notizen mit einem Wort pro Lücke.', trains:'Fachvokabular und den Aufbau einer Vorlesung erfassen, ohne den Faden zu verlieren.'},
  it1:{sec:'writing', name:'Task 1 · Grafik beschreiben', de:'Eine Grafik, Tabelle oder einen Prozess in mindestens 150 Wörtern zusammenfassen. Etwa 20 Minuten.', trains:'Overview, Hauptmerkmale auswählen, Vergleiche und Trend-Wortschatz.'},
  it2:{sec:'writing', name:'Task 2 · Essay', de:'Ein Essay zu einer Meinung, einem Problem oder einer Diskussion, mindestens 250 Wörter. Etwa 40 Minuten.', trains:'Klare Position, alle Teile der Frage beantworten, Absätze mit Begründung und Beispiel.'},
  isp1:{sec:'speaking', name:'Part 1 · Interview', de:'Vier bis fünf kurze Fragen zu Alltagsthemen. Je etwa 30 Sekunden antworten.', trains:'Natürlich und ausführlich genug antworten, ohne auswendig gelernt zu klingen.'},
  isp2:{sec:'speaking', name:'Part 2 · Cue Card', de:'Eine Themenkarte: 1 Minute Vorbereitung mit Notizen, dann bis zu 2 Minuten am Stück sprechen.', trains:'Zwei Minuten flüssig erzählen und alle Punkte der Karte abdecken.'},
  isp3:{sec:'speaking', name:'Part 3 · Diskussion', de:'Abstraktere Fragen zum Thema aus Teil 2. Je etwa 45 Sekunden antworten.', trains:'Meinungen begründen, vergleichen, Beispiele geben und Gedanken weiterentwickeln.'}
};
const TYPE_ORDER = Object.keys(TYPES);
const SKILL = {
  tfng:'TRUE / FALSE / NOT GIVEN', ynng:'YES / NO / NOT GIVEN', headings:'Matching Headings', info:'Matching Information',
  features:'Matching Features', endings:'Satzenden zuordnen', gap:'Lückentext mit Wortlimit', short:'Kurzantworten', mcq:'Multiple Choice',
  'L-gap':'Hören: Formular und Notizen', 'L-mcq':'Hören: Multiple Choice', 'L-match':'Hören: Zuordnung'
};
const CRIT_W = {ta:'Task Achievement / Response', cc:'Coherence and Cohesion', lr:'Lexical Resource', gra:'Grammatical Range and Accuracy'};
const CRIT_S = {fc:'Fluency and Coherence', lr:'Lexical Resource', gra:'Grammatical Range and Accuracy'};

/* ---------- content access ---------- */
const all = t => POOL[t] || [];
const byId = (t,id) => all(t).find(x=>x.id===id);
const trainPool = t => all(t).filter(x=>!x.mock);
const MOCKS = ['A','B','C','D','E','F','G','H','I','J'].map(L=>{
  const p = 'm'+L+'_'; const has = t => all(t).filter(x=>x.mock && x.id.startsWith(p));
  const units = {
    reading: has('irp').map(x=>({type:'irp', id:x.id})),
    listening: ['il1','il2','il3','il4'].flatMap(t=>has(t).map(x=>({type:t, id:x.id}))),
    writing: ['it1','it2'].flatMap(t=>has(t).map(x=>({type:t, id:x.id}))),
    speaking: ['isp1','isp2','isp3'].flatMap(t=>has(t).map(x=>({type:t, id:x.id})))
  };
  return {id:L, name:'Probetest '+L, units};
}).filter(m=>m.units.reading.length && m.units.listening.length);

/* questions of an item, flattened, with group info */
function questions(it){
  const out = []; (it.groups||[]).forEach((g,gi)=>g.qs.forEach((q,qi)=>out.push({g, gi, q, qi, key:gi+'.'+qi})));
  return out;
}
function skillOf(g, type){
  const L = TYPES[type].sec==='listening';
  if (L) return g.k==='gap' ? 'L-gap' : g.k==='match' ? 'L-match' : 'L-mcq';
  if (g.k==='match') return g.sub || 'features';
  if (g.k==='mcq3') return 'mcq';
  if (g.k==='gap') return /\?\s*_{3}\s*$/.test(g.qs[0] && g.qs[0].q || '') ? 'short' : 'gap';
  return g.k;
}
const TFNG = [['TRUE','FALSE','NOT GIVEN'],['YES','NO','NOT GIVEN']];

/* ---------- answer checking ---------- */
const norm = s => String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[–—-]/g,' ').replace(/[.,;:!?"()]+$/g,'').replace(/^[.,;:!?"(]+/,'').replace(/\s+/g,' ').trim();
function gapCheck(g, q, val){
  const v = norm(val); if (!v) return {ok:false, empty:true};
  const lim = g.limit || 3; const n = String(val).trim().split(/\s+/).length;
  const ok = (q.acc||[]).some(a=>norm(a)===v || norm(a).replace(/[ ]/g,'')===v.replace(/[ ]/g,''));
  if (ok && n>lim) return {ok:false, over:true};
  return {ok};
}
function isRight(type, it, x, resp){
  const a = resp[x.key];
  if (x.g.k==='gap') return gapCheck(x.g, x.q, a).ok;
  return a!=null && a!=='' && Number(a)===Number(x.q.a);
}
function rightText(x){
  const g=x.g, q=x.q;
  if (g.k==='gap') return (q.acc||[])[0]||'';
  if (g.k==='tfng'||g.k==='ynng') return TFNG[g.k==='ynng'?1:0][q.a];
  if (g.k==='match') return g.opts[q.a];
  return q.o[q.a];
}
function yourText(x, a){
  const g=x.g, q=x.q; if (a==null || a==='') return '(leer)';
  if (g.k==='gap') return a;
  if (g.k==='tfng'||g.k==='ynng') return TFNG[g.k==='ynng'?1:0][a]||'';
  if (g.k==='match') return g.opts[a]||'';
  return q.o[a]||'';
}

/* ---------- band conversion (published average cut-offs, Academic L and R) ---------- */
const RAW_BAND = [[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[11,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1]];
function rawBand(c, t){ const raw = t===40 ? c : Math.round(c/t*40); for (const [min,b] of RAW_BAND) if (raw>=min) return b; return 0; }
function roundOverall(x){ const f = x - Math.floor(x); const base=Math.floor(x); return f<.25 ? base : f<.75 ? base+.5 : base+1; }
const halfRound = x => Math.round(x*2)/2;

/* ---------- audio: browser voices ---------- */
const VOICE = {airy:['en-GB','f'], glassy:['en-AU','m'], buttery:['en-US','m'], rounded:['en-US','f']};
const FEMALE = /female|woman|libby|sonia|maisie|hazel|susan|serena|kate|karen|natasha|catherine|samantha|ava|allison|zira|jenny|aria|emma|olivia|amy|joanna|salli|kimberly|ivy|moira|tessa|fiona|victoria|google uk english female/i;
const MALE = /male|man|ryan|thomas|daniel|george|william|james|lee|gordon|oliver|arthur|guy|davis|tony|christopher|eric|matthew|joey|justin|alex|fred|google uk english male|rishi/i;
let VOICES = [];
function loadVoices(){ try { VOICES = (speechSynthesis.getVoices()||[]).filter(v=>/^en/i.test(v.lang)); } catch(e){ VOICES=[]; } }
if ('speechSynthesis' in window){ loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice(key){
  let [lang, g] = VOICE[key] || ['en-GB','f'];
  if (SETTINGS.accent==='uk') lang='en-GB'; else if (SETTINGS.accent==='us') lang='en-US';
  const L = VOICES.filter(v=>v.lang.replace('_','-').toLowerCase()===lang.toLowerCase());
  const pool = L.length ? L : VOICES.filter(v=>/en-gb/i.test(v.lang.replace('_','-'))).concat(VOICES);
  const want = g==='f' ? FEMALE : MALE, avoid = g==='f' ? MALE : FEMALE;
  return pool.find(v=>want.test(v.name) && !(g==='f' && /\bmale\b/i.test(v.name) && !/female/i.test(v.name))) || pool.find(v=>!avoid.test(v.name)) || pool[0] || null;
}
let AUDIO = null;
function stopAudio(){ if (AUDIO){ AUDIO.stopped=true; AUDIO=null; } try{ speechSynthesis.cancel(); }catch(e){} }
function playLines(lines, onLine){
  stopAudio();
  const job = {stopped:false}; AUDIO = job;
  return new Promise((res, rej)=>{
    if (!('speechSynthesis' in window)) return rej({code:'unsupported'});
    let i = 0;
    const next = () => {
      if (job.stopped) return rej({code:'stopped'});
      if (i>=lines.length){ AUDIO=null; return res(); }
      const [who, voice, text] = lines[i]; onLine && onLine(i);
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(voice); if (v){ u.voice=v; u.lang=v.lang; } else u.lang='en-GB';
      u.rate = SETTINGS.rate || 1;
      let done=false; const fin = () => { if (done) return; done=true; i++; setTimeout(next, 350); };
      u.onend = fin; u.onerror = e => { if (job.stopped) rej({code:'stopped'}); else fin(); };
      speechSynthesis.speak(u);
    };
    next();
  });
}
function sayOnce(text, voice){ return playLines([['Examiner', voice||'airy', text]]).catch(()=>{}); }

/* ---------- capabilities (speech recognition, AI) ---------- */
let DICT=null, SAMPLE=null;
(async function(){
  for (let i=0;i<30 && !(window.claude && window.claude.use);i++) await new Promise(r=>setTimeout(r,100));
  if (window.claude && window.claude.use){
    const get = n => window.claude.use(n).catch(()=>null);
    [DICT, SAMPLE] = await Promise.all([get('dictation'), get('sample')]);
  }
})();

/* ---------- state ---------- */
let VIEW='home', RUN=null, TAB='start', TRAIN_SEC='all', TIMER=null;
try { const t=sessionStorage.getItem('ielts.tab'); if (t) TAB=t; } catch(e){}
function setTab(id){ TAB=id; try{ sessionStorage.setItem('ielts.tab', id); }catch(e){} goHome(); }

/* ---------- navigation bar ---------- */
const TABS = [
  {id:'start', label:'Start', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>'},
  {id:'tests', label:'Probetests', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/></svg>'},
  {id:'training', label:'Training', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>'},
  {id:'progress', label:'Fortschritt', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>'},
  {id:'more', label:'Einstellungen', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15.1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'}
];
function logo(){
  const b = h('button',{class:'brand logo', 'aria-label':'Zur Startseite', title:'Zur Startseite', onclick:()=>{ if (VIEW==='run'){ saveRun(); } stopAudio(); window.dispatchEvent(new Event('prepvio:landing')); }},
    h('span',{class:'logo-mk','aria-hidden':'true'}, h('i'),h('i'),h('i'),h('i'),h('i'),h('i')), h('span',{class:'logo-tx'},'prepvio'));
  return b;
}
function navButtons(cls){
  return TABS.map(t=>h('button',{class:cls+(VIEW==='home'&&TAB===t.id?' on':''), 'aria-current':VIEW==='home'&&TAB===t.id?'page':null, onclick:()=>{ if (VIEW==='run'){ saveRun(); stopAudio(); clearTimer(); } setTab(t.id); }},
    h('span',{class:'nav-ic', svg:t.ic}), h('span',{class:'nav-tx'}, t.label)));
}
/* one test per area: no switch here, the other test is picked on the landing page */
function examLabel(){
  return h('span',{class:'exam-label', title:'Du trainierst für IELTS Academic'}, 'IELTS Academic');
}
function renderBar(){
  BAR.replaceChildren(logo());
  const inRun = VIEW==='run' && RUN;
  document.body.classList.toggle('in-run', !!inRun);
  document.body.classList.toggle('home-full', VIEW==='home');
  if (inRun){
    const s = RUN.secs[RUN.si];
    BAR.append(h('span',{class:'secchip sec-'+s.key}, SEC[s.key].name),
      h('span',{class:'progress'}, RUN.mode==='train' ? 'Aufgabe '+(RUN.ui+1)+' von '+s.units.length : SEC[s.key].de+' · Teil '+(RUN.ui+1)+' von '+s.units.length),
      h('span',{class:'spacer'}), h('span',{class:'clock', id:'clock', hidden:true}),
      h('button',{class:'btn small', onclick:()=>{ saveRun(); stopAudio(); clearTimer(); goHome(); toast('Dein Stand ist gespeichert.'); }}, '← Hauptmenü'),
      h('button',{class:'btn small ghost', onclick:e=>{ e.target.replaceWith(h('span',{class:'row small'}, 'Beenden und auswerten?', h('button',{class:'btn small', onclick:()=>finishRun()},'Ja'), h('button',{class:'btn small ghost', onclick:renderBar},'Nein'))); }}, 'Beenden'));
    TABBAR.hidden = true; PBAR.hidden = false;
    const tot = RUN.secs.reduce((a,s)=>a+s.units.length,0); let d=0; for (let i=0;i<RUN.si;i++) d+=RUN.secs[i].units.length; d+=RUN.ui;
    PBAR.firstElementChild.style.width = (100*d/tot)+'%';
    tick();
  } else {
    BAR.append(h('nav',{class:'topnav','aria-label':'Hauptnavigation'}, navButtons('topnav-btn')), h('span',{class:'spacer'}), examLabel());
    TABBAR.hidden=false; TABBAR.replaceChildren(...navButtons('tab-btn')); PBAR.hidden=true;
  }
}

/* ---------- page building blocks (same look as the TOEFL area) ---------- */
function band(kids, dark){ return h('section',{class:'band'+(dark?' band-dark':'')}, dark? h('div',{class:'aurora','aria-hidden':'true'}, h('b'),h('b'),h('b')):null, h('div',{class:'band-in'}, kids)); }
function stageBanner(o){
  return h('section',{class:'stage-hero'+(o.compact?' compact':'')+(o.sec?' sec-'+o.sec:'')},
    h('div',{class:'aurora','aria-hidden':'true'}, h('b'),h('b'),h('b')),
    h('div',{class:'stage-hero-main'},
      h('div',{class:'stage-kicker'}, o.sec? h('span',{class:'stage-dot'}):null, o.kicker),
      h(o.compact?'h2':'h1',null,o.title), o.sub? h('p',{class:'stage-sub'}, o.sub):null,
      o.meta? h('div',{class:'stage-meta'}, o.meta.map(m=>h('span',null,m))):null, o.actions||null),
    o.big!=null? h('div',{class:'stage-big'}, h('b',null,o.big), o.bigSub? h('small',null,o.bigSub):null):null, o.right||null);
}
const secHead = (eyebrow, title, sub) => h('header',{class:'sec-head'}, eyebrow? h('div',{class:'eyebrow'},eyebrow):null, h('h2',null,title), sub? h('p',{class:'muted'},sub):null);
function goHome(){
  VIEW='home'; RUN=null; stopAudio(); clearTimer(); stopRec(); renderBar(); APP.replaceChildren();
  const V = {start:viewStart, tests:viewTests, training:viewTraining, progress:viewProgress, more:viewMore}[TAB] || viewStart;
  const parts = V();
  APP.append(h('div',{class:'view view-'+TAB}, parts.top ? band(parts.top, true) : null, (parts.bands||[]).map(b=>band(b.kids, b.dark))));
  window.scrollTo(0,0);
}

/* ---------- statistics ---------- */
function logAnswers(type, it, resp){
  const log = store.get('answers', []); const now=Date.now();
  for (const x of questions(it)) log.push({d:now, type, id:it.id, skill:skillOf(x.g, type), ok:isRight(type,it,x,resp)});
  store.set('answers', log.slice(-3000));
}
function skillStats(){
  const by = {}; for (const a of store.get('answers', [])) (by[a.skill] = by[a.skill]||[]).push(a.ok);
  return Object.entries(by).map(([skill, arr])=>{ const last = arr.slice(-30); const c = last.filter(Boolean).length; return {skill, n:last.length, c, p:c/last.length}; });
}
const weaknesses = () => skillStats().filter(s=>s.n>=4 && s.p<.75).sort((a,b)=>a.p-b.p);
function secAcc(sec){
  const done = store.get('done', {}); let c=0, n=0, cnt=0, tot=0;
  for (const t of TYPE_ORDER.filter(x=>TYPES[x].sec===sec)){ const p=trainPool(t); tot+=p.length; for (const it of p){ const d=done[t+':'+it.id]; if (d){ cnt++; if (d.n){ c+=d.c; n+=d.n; } } } }
  const subj = store.get('subj', {}); let sb=0, sn=0;
  for (const [k,v] of Object.entries(subj)) if (TYPES[k.split(':')[0]] && TYPES[k.split(':')[0]].sec===sec && v.band!=null){ sb+=v.band; sn++; }
  return {acc: n? c/n : null, band: n? rawBand(c,n) : sn? halfRound(sb/sn) : null, done:cnt, total:tot};
}
function markDone(type, it, c, n, extra){
  const d = store.get('done', {}); d[type+':'+it.id] = Object.assign({d:Date.now(), c, n}, extra||{}); store.set('done', d);
  if (n && c/n < .8){ const w = store.get('mistakes', {}); w[type+':'+it.id] = {d:Date.now(), c, n}; store.set('mistakes', w); }
  else { const w = store.get('mistakes', {}); if (w[type+':'+it.id]){ delete w[type+':'+it.id]; store.set('mistakes', w); } }
}
function logWrong(type, it, resp){
  const log = store.get('wrong', []);
  for (const x of questions(it)) if (!isRight(type,it,x,resp)) log.push({d:Date.now(), type, id:it.id, skill:skillOf(x.g,type), q:(x.q.q||'').slice(0,200), your:yourText(x, resp[x.key]), right:rightText(x)});
  store.set('wrong', log.slice(-400));
}

/* ================= VIEWS ================= */
function lastExam(){ const hs=store.get('history', []); return hs.length? hs[hs.length-1] : null; }
function viewStart(){
  const ex = lastExam(); const weak = weaknesses(); const mist = Object.keys(store.get('mistakes', {}));
  const hr = new Date().getHours(); const greet = hr<5?'Gute Nacht':hr<11?'Guten Morgen':hr<18?'Hallo':'Guten Abend';
  const top = [h('section',{class:'dash-hero'},
    h('div',{class:'aurora','aria-hidden':'true'}, h('b'),h('b'),h('b')),
    h('div',{class:'dash-hero-main'},
      h('div',{class:'eyebrow'}, greet+' · IELTS Academic'),
      h('h1',null,'Trainiere jeden Aufgabentyp. Kostenlos.'),
      h('p',{class:'lead'}, 'Reading, Listening, Writing und Speaking im Format des computerbasierten IELTS Academic. Mit Lösungen und Erklärungen auf Deutsch, Band-Schätzung von 0 bis 9.'),
      h('div',{class:'row'}, h('button',{class:'btn primary lg', onclick:()=>setTab('training')}, 'Kostenlos üben'), h('button',{class:'btn glass lg', onclick:()=>setTab('tests')}, 'Probetests ansehen'))),
    h('div',{class:'dash-hero-side'},
      h('div',{class:'hero-band'}, h('div',{class:'eyebrow'}, 'Geschätztes Band'), h('div',{class:'big'}, ex? fmtBand(ex.overall) : '–'), h('div',{class:'small'}, ex? 'aus '+ex.name+' · Schätzung' : 'nach deinem ersten Probetest')),
      h('div',{class:'hero-band'}, h('div',{class:'eyebrow'}, 'Typische Anforderung'), h('div',{class:'small'}, 'Viele Master-Programme verlangen 6,5 insgesamt, oft mit mindestens 6,0 in jedem Teil. Manche wollen 7,0.'))))];
  const recs = [];
  if (mist.length) recs.push(h('article',{class:'rec'}, h('span',{class:'rec-tag bad'},'Fehlerheft'), h('h3',null, mist.length+' Aufgaben zum Wiederholen'), h('p',{class:'small muted'}, 'Aufgaben unter 80 % kommen hierher.'), h('button',{class:'btn small', onclick:()=>startRun(mistakeRun())}, 'Wiederholen')));
  if (weak.length) recs.push(h('article',{class:'rec'}, h('span',{class:'rec-tag warn'},'Schwäche'), h('h3',null, SKILL[weak[0].skill]||weak[0].skill), h('p',{class:'small muted'}, Math.round(weak[0].p*100)+' % richtig in deinen letzten '+weak[0].n+' Antworten.'), h('button',{class:'btn small', onclick:()=>startRun(weakRun(weak[0].skill))}, 'Gezielt üben')));
  const done = store.get('done', {});
  const next = TYPE_ORDER.map(t=>({t, it:trainPool(t).find(x=>!done[t+':'+x.id])})).find(x=>x.it);
  if (next) recs.push(h('article',{class:'rec sec-'+TYPES[next.t].sec}, h('span',{class:'rec-tag'}, SEC[TYPES[next.t].sec].name), h('h3',null, TYPES[next.t].name), h('p',{class:'small muted'}, 'Noch nicht geübt.'), h('button',{class:'btn small', onclick:()=>startRun(trainRun(next.t, next.it.id))}, 'Jetzt üben')));
  const tiles = SECS.map(sk=>{ const a=secAcc(sk); return h('button',{class:'stile sec-'+sk, onclick:()=>{ TRAIN_SEC=sk; setTab('training'); }},
    h('div',{class:'stile-top'}, h('span',{class:'stile-ic', svg:IC[sk]}), h('span',{class:'stile-name'}, SEC[sk].name)),
    h('div',{class:'small muted'}, a.done+' von '+a.total+' Aufgaben geübt'),
    h('div',{class:'stile-foot'}, h('b',null, a.band!=null ? '≈ Band '+fmtBand(a.band) : 'noch offen'))); });
  return {top, bands:[
    {kids:[secHead('Heute','Empfohlen für dich'), h('div',{class:'recs'}, recs)]},
    {kids:[secHead('Überblick','Deine vier Teile', 'Die Band-Schätzung pro Teil stammt aus deinen Trainingsergebnissen.'), h('div',{class:'sec-tiles'}, tiles)]},
    {kids:[secHead('So läuft der Test','IELTS Academic in 2 Stunden 45 Minuten'), h('div',{class:'about-parts'}, SECS.map((sk,i)=>h('div',{class:'about-part sec-'+sk}, h('span',{class:'about-num'}, '0'+(i+1)), h('h3',null, SEC[sk].name), h('p',null, SEC[sk].exam), h('p',{class:'small'}, SEC[sk].text))))], dark:true},
    {kids:[disclaimer()]}
  ]};
}
function disclaimer(){
  return h('p',{class:'small muted ielts-note'}, 'IELTS ist eine eingetragene Marke von British Council, IDP IELTS und Cambridge University Press & Assessment. Prepvio ist nicht mit den IELTS-Partnern verbunden und wird von ihnen weder unterstützt noch geprüft. Alle Übungsmaterialien sind eigenständig erstellt. Band-Werte sind Schätzungen.');
}
function viewTests(){
  const hist = store.get('history', []);
  const cards = MOCKS.map(m=>{
    const last = hist.filter(x=>x.mock===m.id).pop(); const nq = m.units.reading.length && m.units.listening.length;
    return h('article',{class:'mock'},
      h('div',{class:'mock-art'}, h('span',null, m.id)),
      h('div',{class:'mock-body stack-s'},
        h('h3',null, m.name), h('p',{class:'small muted'}, 'Listening 40 Fragen · Reading 40 Fragen in 60 Min · Writing 2 Aufgaben in 60 Min · Speaking 3 Teile'),
        last ? h('span',{class:'pill good'}, 'Zuletzt: Band '+fmtBand(last.overall)) : null,
        h('div',{class:'row'}, mockOpen(MOCKS.indexOf(m))
          ? [h('button',{class:'btn primary small', onclick:()=>startRun(examRun(m, SECS))}, 'Kompletter Test'), ...SECS.map(sk=>h('button',{class:'btn small', onclick:()=>startRun(examRun(m,[sk]))}, SEC[sk].name))]
          : h('button',{class:'btn small primary', onclick:()=>{ TAB='more'; goHome(); toast(PASS().active ? 'Dieser Probetest ist nicht in deinem Pass.' : 'Probetests gibt es im Pass. Einen Gutscheincode löst du hier ein.'); }}, 'Freischalten'))));
  });
  return {top:[stageBanner({kicker:'Probetests', title:'Volle Länge, echte Zeit', sub:'Wie am Testtag: Listening (jede Aufnahme nur einmal), Reading 60 Minuten, Writing 60 Minuten, danach Speaking. Am Ende bekommst du eine Band-Schätzung von 0 bis 9 pro Teil und insgesamt.'})],
    bands:[{kids:[secHead('Deine Tests', MOCKS.length+' Probetests', 'Aufgaben aus den Probetests kommen im Training nie vor.'), h('div',{class:'mock-grid'}, cards)]},
      hist.length ? {kids:[secHead('Verlauf','Abgeschlossene Probetests'), h('div',{class:'panel tbl-wrap'}, h('table',{class:'tbl'}, h('thead',null,h('tr',null, ['Datum','Test','Listening','Reading','Writing','Speaking','Gesamt'].map(x=>h('th',null,x)))),
        h('tbody',null, hist.slice().reverse().map(x=>h('tr',null, h('td',null,new Date(x.d).toLocaleDateString('de-DE')), h('td',null,x.name), SECS.map(s=>h('td',null, x.bands[s]!=null? fmtBand(x.bands[s]):'–')), h('td',null, h('b',null, fmtBand(x.overall))))))))]} : null].filter(Boolean)};
}
function typeCard(t){
  const T=TYPES[t]; const pool=trainPool(t); const done=store.get('done',{}); const nd=pool.filter(x=>done[t+':'+x.id]).length;
  let c=0,n=0; for (const x of pool){ const d=done[t+':'+x.id]; if (d&&d.n){ c+=d.c; n+=d.n; } }
  const subj = Object.entries(store.get('subj',{})).filter(([k])=>k.startsWith(t+':')).map(([,v])=>v.band).filter(v=>v!=null);
  return h('article',{class:'tcard tcard-xl sec-'+T.sec},
    h('div',{class:'tcard-head'}, h('span',{class:'tcard-ic', svg:IC[T.sec]}),
      h('span',{class:'row', style:'gap:6px'}, n? h('span',{class:'pill '+(c/n>=.8?'good':c/n>=.6?'warn':'bad')}, Math.round(c/n*100)+' % richtig'):null,
        subj.length? h('span',{class:'pill'}, 'Ø Band '+fmtBand(subj.reduce((a,b)=>a+b,0)/subj.length)):null,
        h('span',{class:'pill free'}, pool.length+' Aufgaben'))),
    h('h3',null, T.name),
    h('div',{class:'tcard-txt'}, h('div',null, h('b',null,'So läuft es'), h('p',null,T.de)), h('div',null, h('b',null,'Das trainierst du'), h('p',null,T.trains))),
    h('div',{class:'tcard-foot'}, h('div',{class:'meter'}, h('i',{style:'width:'+(pool.length? nd/pool.length*100:0)+'%'})), h('span',{class:'small muted'}, nd+' / '+pool.length+' erledigt')),
    h('div',{class:'row'}, h('button',{class:'btn small primary', disabled: pool.length? null:true, onclick:()=>startRun(trainRun(t))}, 'Üben'),
      h('details',{class:'ilist'}, h('summary',{class:'btn small'}, 'Aufgaben'), h('div',{class:'ilist-in'}, pool.map((it,i)=>{ const d=done[t+':'+it.id]; return h('button',{class:'ilist-btn', onclick:()=>startRun(trainRun(t, it.id))}, h('span',null, (i+1)+'. '+(it.title||it.topic||it.card||'Aufgabe')), h('span',{class:'small muted'}, d? (d.n? d.c+'/'+d.n+' richtig' : 'bearbeitet') : 'offen')); })))));
}
function viewTraining(){
  const seg = (v,label) => h('button',{class:'seg-btn'+(TRAIN_SEC===v?' on':'')+(v!=='all'?' sec-'+v:''), 'aria-pressed':String(TRAIN_SEC===v), onclick:()=>{ TRAIN_SEC=v; goHome(); }}, v!=='all'? h('span',{class:'seg-dot'}):null, label);
  const top = [stageBanner({kicker:'Training · IELTS Academic', title:'Nach Aufgabentyp üben', sub:'Ohne Zeitdruck. Nach jeder Aufgabe siehst du die Lösung mit Erklärung auf Deutsch, beim Hören auch das Transkript.'}),
    h('div',{class:'train-nav'}, h('div',{class:'seg seg-lg'}, seg('all','Alle Bereiche'), SECS.map(k=>seg(k, SEC[k].name))))];
  const secs = TRAIN_SEC==='all' ? SECS : [TRAIN_SEC]; const kids=[];
  if (TRAIN_SEC==='all'){
    const mist=Object.keys(store.get('mistakes',{})); const weak=weaknesses(); const tt=h('div',{class:'train-top'});
    if (mist.length) tt.append(h('div',{class:'mini-card'}, h('div',null,h('b',null,'Fehlerheft'), h('div',{class:'small muted'}, mist.length+' Aufgaben zum Wiederholen')), h('button',{class:'btn small primary', onclick:()=>startRun(mistakeRun())},'Wiederholen')));
    if (weak.length) tt.append(h('div',{class:'mini-card'}, h('div',null,h('b',null,'Schwächen gezielt trainieren'), h('div',{class:'small muted'}, weak.slice(0,3).map(w=>SKILL[w.skill]).join(' · '))), h('button',{class:'btn small', onclick:()=>startRun(weakRun(weak[0].skill))},'Starten')));
    if (tt.childElementCount) kids.push(tt);
  }
  for (const sk of secs){
    const types = TYPE_ORDER.filter(t=>TYPES[t].sec===sk);
    kids.push(h('section',{class:'tsec sec-'+sk},
      h('div',{class:'tsec-hero'}, h('div',{class:'aurora','aria-hidden':'true'}, h('b'),h('b'),h('b')),
        h('div',{class:'tsec-main'}, h('div',{class:'stage-kicker'}, h('span',{class:'stage-dot'}), SEC[sk].de+' · '+types.length+' Aufgabentypen'), h('h2',null, SEC[sk].name), h('p',{class:'stage-sub'}, SEC[sk].text)),
        h('div',{class:'tsec-side'}, h('div',{class:'tsec-fact'}, h('small',null,'In der Prüfung'), h('b',null, SEC[sk].exam)), h('div',{class:'tsec-fact'}, h('small',null,'Tipp'), h('span',null, SEC[sk].tip)))),
      critPanel(sk),
      h('div',{class:'type-grid type-grid-xl'}, types.map(typeCard))));
  }
  return {top, bands:[{kids}]};
}
function critPanel(sk){
  const txt = {
    reading:['1 Punkt pro richtige Antwort, kein Abzug für falsche. Rechtschreibung zählt, das Wortlimit auch.','Band 7 ab etwa 30 von 40, Band 8 ab etwa 35 von 40.'],
    listening:['1 Punkt pro richtige Antwort. Falsch geschriebene Antworten oder zu viele Wörter zählen als falsch.','Band 7 ab etwa 30 von 40, Band 8 ab etwa 35 von 40.'],
    writing:['Vier Kriterien mit je Band 0 bis 9: Aufgabenerfüllung, Kohärenz und Kohäsion, Wortschatz, Grammatik. Task 2 zählt doppelt.','Band 7: klarer Überblick bzw. klare Position, flexible Verknüpfung, einige seltenere Wörter, viele fehlerfreie komplexe Sätze.'],
    speaking:['Vier Kriterien: Flüssigkeit und Kohärenz, Wortschatz, Grammatik, Aussprache. Die Aussprache kann diese Seite nicht bewerten.','Band 7: spricht ausführlich mit wenig Zögern, nutzt auch seltenere Wörter und komplexe Strukturen.']
  }[sk];
  return h('div',{class:'ets-crit'}, h('div',{class:'ets-head'}, h('span',{class:'ets-badge'},'Bewertung'), h('b',null,'So wird '+SEC[sk].name+' bewertet')), h('p',null, txt[0]), h('div',{class:'ets-bands'}, h('div',{class:'ets-band'}, h('small',null,'Band 7 und höher'), h('span',null, txt[1]))));
}
function viewProgress(){
  const stats = skillStats().sort((a,b)=>a.p-b.p); const wrong = store.get('wrong', []).slice(-40).reverse(); const mist = store.get('mistakes', {});
  const top = [stageBanner({kicker:'Fortschritt', title:'Wo du stehst', sub:'Band-Schätzung pro Teil, Treffer nach Fragetyp und dein Fehlerheft.'})];
  const tiles = SECS.map(sk=>{ const a=secAcc(sk); return h('div',{class:'stile sec-'+sk, style:'cursor:default'}, h('div',{class:'stile-top'}, h('span',{class:'stile-ic', svg:IC[sk]}), h('span',{class:'stile-name'}, SEC[sk].name)), h('div',{class:'small muted'}, a.acc!=null? Math.round(a.acc*100)+' % richtig' : a.band!=null? 'aus deinen Bewertungen' : 'noch keine Daten'), h('div',{class:'stile-foot'}, h('b',null, a.band!=null? '≈ Band '+fmtBand(a.band) : '–'))); });
  const skillRows = stats.length ? h('div',{class:'panel stack-s'}, stats.map(s=>h('div',{class:'skill-row'}, h('span',null, SKILL[s.skill]||s.skill), h('div',{class:'meter'}, h('i',{style:'width:'+Math.round(s.p*100)+'%'})), h('span',{class:'small'}, Math.round(s.p*100)+' % · '+s.n), s.n>=4 && s.p<.75 ? h('button',{class:'btn small', onclick:()=>startRun(weakRun(s.skill))}, 'Üben') : h('span')))) : h('p',{class:'muted'}, 'Sobald du Aufgaben prüfst, siehst du hier deine Trefferquote je Fragetyp (die letzten 30 Antworten).');
  const mistList = Object.keys(mist).length ? h('div',{class:'panel stack-s'}, h('div',{class:'row', style:'justify-content:space-between'}, h('b',null, Object.keys(mist).length+' Aufgaben im Fehlerheft'), h('button',{class:'btn small primary', onclick:()=>startRun(mistakeRun())},'Alle wiederholen')),
    wrong.length ? h('table',{class:'tbl'}, h('thead',null,h('tr',null, ['Fragetyp','Frage','Deine Antwort','Richtig'].map(x=>h('th',null,x)))), h('tbody',null, wrong.map(w=>h('tr',null, h('td',null,SKILL[w.skill]||w.skill), h('td',{class:'small'}, w.q), h('td',{class:'small', style:'color:var(--bad)'}, w.your), h('td',{class:'small', style:'color:var(--good)'}, w.right))))) : null) : h('p',{class:'muted'}, 'Noch leer. Lange Aufgaben unter 80 % landen hier.');
  return {top, bands:[{kids:[secHead('Teile','Band-Schätzung pro Teil'), h('div',{class:'sec-tiles'}, tiles)]}, {kids:[secHead('Fehleranalyse','Treffer nach Fragetyp','Schwach heißt: unter 75 % bei mindestens 4 Antworten. Mit „Üben“ startest du Aufgaben genau dieses Typs.'), skillRows]}, {kids:[secHead('Fehlerheft','Deine Fehler'), mistList]}]};
}
function viewMore(){
  const rate = h('div',{class:'seg'}, [[.9,'0,9x'],[1,'1,0x'],[1.15,'1,15x']].map(([v,l])=>h('button',{class:'seg-btn'+(SETTINGS.rate===v?' on':''), onclick:()=>{ SETTINGS.rate=v; saveSettings(); goHome(); }}, l)));
  const acc = h('div',{class:'seg'}, [['mix','Gemischt (UK, AUS, US)'],['uk','Nur britisch'],['us','Nur amerikanisch']].map(([v,l])=>h('button',{class:'seg-btn'+(SETTINGS.accent===v?' on':''), onclick:()=>{ SETTINGS.accent=v; saveSettings(); goHome(); }}, l)));
  return {top:[stageBanner({kicker:'Einstellungen', title:'Einstellungen', sub:'Audio, Zugang und deine Daten.'})], bands:[{kids:[
    h('div',{class:'panel stack-s'}, h('b',null,'Dein Test'), h('p',{class:'small muted'}, 'Du trainierst für IELTS Academic. Einen anderen Test wählst du auf der Startseite, Fortschritt und Pässe gelten pro Test.'), h('div',{class:'row'}, h('button',{class:'btn', onclick:()=>{ stopAudio(); window.dispatchEvent(new Event('prepvio:landing')); }}, '← Zur Startseite'))),
    ...(window.prepvioAccount && window.prepvioAccount.available() ? [window.prepvioAccount.panel()] : []),
    h('div',{class:'panel stack-s'}, h('b',null,'Sprechtempo beim Hören'), h('p',{class:'small muted'}, 'Im echten Test sprechen die Stimmen in normalem Tempo. 1,0x entspricht dem.'), rate, h('b',null,'Akzente'), acc, h('button',{class:'btn small', onclick:()=>sayOnce('Good morning, and welcome to the city library. My name is Clare, and I will be showing you around today.','airy')}, 'Stimme testen')),
    ...(window.prepvioAccount && window.prepvioAccount.available() ? [window.prepvioAccount.passPanel('ielts')] : []),
    h('div',{class:'panel stack-s'}, h('b',null,'Daten'), h('p',{class:'small muted'}, window.prepvioAccount && window.prepvioAccount.user() ? 'Dein IELTS-Fortschritt ist in deinem Konto gesichert.' : 'Ohne Konto liegt dein IELTS-Fortschritt nur in diesem Browser.'), h('div',{class:'row'},
      h('button',{class:'btn small', onclick:()=>{ const data={}; for (let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if (k.startsWith('ielts.')) data[k]=localStorage.getItem(k); } const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'})), download:'prepvio-ielts.json'}); a.click(); }}, 'Exportieren'),
      h('button',{class:'btn small ghost', onclick:e=>{ e.target.replaceWith(h('span',{class:'row small'}, 'Wirklich alles löschen?', h('button',{class:'btn small', onclick:()=>{ Object.keys(localStorage).filter(k=>k.startsWith('ielts.')).forEach(k=>localStorage.removeItem(k)); toast('Gelöscht'); goHome(); }}, 'Ja'))); }}, 'Fortschritt löschen'))),
    disclaimer()]}]};
}

/* ================= RUNS ================= */
function trainRun(t, id){
  const pool = trainPool(t); const done = store.get('done',{});
  let list = id ? [id] : pool.filter(x=>!done[t+':'+x.id]).map(x=>x.id);
  if (!list.length) list = pool.slice().sort((a,b)=>(done[t+':'+a.id].d)-(done[t+':'+b.id].d)).map(x=>x.id);
  return {mode:'train', title:TYPES[t].name, secs:[{key:TYPES[t].sec, units:list.slice(0, id?1:3).map(x=>({type:t, id:x}))}]};
}
function mistakeRun(){
  const keys = Object.entries(store.get('mistakes',{})).sort((a,b)=>a[1].d-b[1].d).map(([k])=>k).slice(0,6);
  const bySec = {}; for (const k of keys){ const [t,id]=k.split(':'); if (!byId(t,id)) continue; (bySec[TYPES[t].sec]=bySec[TYPES[t].sec]||[]).push({type:t,id}); }
  return {mode:'train', title:'Fehlerheft', secs:SECS.filter(s=>bySec[s]).map(s=>({key:s, units:bySec[s]}))};
}
function weakRun(skill){
  const done = store.get('done',{}); const cands=[];
  for (const t of TYPE_ORDER) for (const it of trainPool(t)) if ((it.groups||[]).some(g=>skillOf(g,t)===skill)) cands.push({type:t, id:it.id, d:(done[t+':'+it.id]||{d:0}).d});
  cands.sort((a,b)=>a.d-b.d); const pick = cands.slice(0,2);
  if (!pick.length) return mistakeRun();
  return {mode:'train', title:'Schwäche: '+(SKILL[skill]||skill), secs:[{key:TYPES[pick[0].type].sec, units:pick.map(({type,id})=>({type,id}))}]};
}
function examRun(m, secs){
  const order = ['listening','reading','writing','speaking'].filter(s=>secs.includes(s));
  return {mode:'exam', mock:m.id, title:m.name, secs:order.map(s=>({key:s, units:m.units[s], time:SEC[s].time}))};
}
/* Mock tests open in order (A, B, ...) up to the pass's number; their items come from the server.
   Mistake book needs a pass (Basis and up), weakness training a Plus pass. Mistakes are still collected for free. */
const mockOpen = i => { const p = PASS(); return !!p.active && i >= 0 && i < (p.mocks||0); };
const runLoaded = run => run.secs.every(s=>s.units.every(u=>{ const it = byId(u.type,u.id); return it && !it.stub; }));
function passGate(run){
  if (!run) return true;
  if (run.mode==='exam'){
    const i = MOCKS.findIndex(m=>m.id===run.mock);
    if (!mockOpen(i)){ TAB='more'; goHome(); toast(i>=0 && PASS().active ? 'Dieser Probetest ist nicht in deinem Pass. Mit dem Probetest-Paket bekommst du weitere.' : 'Probetests gibt es im Pass.'); return false; }
    if (!runLoaded(run)){ toast('Der Probetest wird geladen. Bitte lade die Seite einmal neu.'); return false; }
    return true;
  }
  const msg = run.title==='Fehlerheft' && !unlocked() ? 'Das Fehlerheft gibt es ab dem Basis-Pass. Deine Fehler werden schon jetzt gesammelt.'
    : String(run.title||'').startsWith('Schwäche') && !PASS().weakTraining ? 'Das Schwächen-Training gibt es ab dem Plus-Pass.' : null;
  if (!msg) return true;
  TAB='more'; goHome(); toast(msg); return false;
}
function startRun(run){
  if (!passGate(run)) return;
  if (!run || !run.secs.length || !run.secs[0].units.length){ toast('Keine passenden Aufgaben gefunden.'); return; }
  RUN = Object.assign({si:0, ui:0, resp:{}, checked:{}, played:{}, started:Date.now(), intro:run.mode==='exam'}, run);
  VIEW='run'; render();
}
function saveRun(){ if (RUN){ if (RUN.deadline) RUN.left = Math.max(0, (RUN.deadline-Date.now())/1000); store.set('run', RUN); } }
const ukey = u => u.type+':'+u.id;
const curUnit = () => RUN.secs[RUN.si].units[RUN.ui];
const respOf = u => (RUN.resp[ukey(u)] = RUN.resp[ukey(u)] || {});

/* ---------- timer ---------- */
function clearTimer(){ if (TIMER){ clearInterval(TIMER); TIMER=null; } }
function startSectionTimer(sec){
  clearTimer(); if (!sec.time) { RUN.deadline=null; return; }
  if (!RUN.deadline) RUN.deadline = Date.now() + (RUN.left!=null ? RUN.left : sec.time)*1000;
  RUN.left = null;
  TIMER = setInterval(tick, 1000); tick();
}
function tick(){
  const c = document.getElementById('clock'); if (!c || !RUN || !RUN.deadline) return;
  const left = (RUN.deadline - Date.now())/1000; c.hidden=false; c.textContent = fmtTime(left); c.classList.toggle('low', left<300);
  if (left<=0){ clearTimer(); toast('Die Zeit ist abgelaufen.'); stopAudio(); stopRec(); nextSection(); }
}

/* ---------- rendering a unit ---------- */
function render(){
  stopRec();
  renderBar(); APP.replaceChildren(); window.scrollTo(0,0);
  const s = RUN.secs[RUN.si];
  if (RUN.mode==='exam' && RUN.intro){ return renderIntro(s); }
  if (RUN.mode==='exam' && !TIMER) startSectionTimer(s);
  const u = curUnit(); const it = byId(u.type, u.id); const T = TYPES[u.type];
  const wrap = h('div',{class:'run-view mode-'+RUN.mode+' stack sec-'+s.key});
  wrap.append(stageBanner({compact:true, sec:s.key, kicker:(RUN.mode==='exam'?'Probetest · ':'Training · ')+SEC[s.key].name, title:T.name, sub:it.title||it.topic||'', meta:[(RUN.mode==='exam'?'Teil ':'Aufgabe ')+(RUN.ui+1)+' von '+s.units.length]}));
  const sec = T.sec;
  if (sec==='reading') wrap.append(renderReading(u, it));
  else if (sec==='listening') wrap.append(renderListening(u, it));
  else if (sec==='writing') wrap.append(renderWriting(u, it));
  else wrap.append(renderSpeaking(u, it));
  wrap.append(footer(u, it));
  APP.append(h('div',{class:'view'}, band([wrap])));
  saveRun();
}
function renderIntro(s){
  const n = s.key==='reading'||s.key==='listening' ? '40 Fragen' : s.key==='writing' ? '2 Aufgaben' : '3 Teile';
  const rules = {
    listening:['Jede Aufnahme läuft nur einmal. Du kannst nicht zurückspulen.','Beantworte die Fragen, während du hörst. Am Ende hast du Zeit zum Prüfen.','Schreib Antworten in Lücken exakt, Rechtschreibung zählt.'],
    reading:['60 Minuten für drei Texte, ohne Extrazeit.','Du kannst frei zwischen den Texten wechseln.','Lücken: Wörter aus dem Text übernehmen, Wortlimit beachten.'],
    writing:['60 Minuten für beide Aufgaben. Du kannst frei wechseln.','Task 1 mindestens 150 Wörter, Task 2 mindestens 250 Wörter.','Task 2 zählt doppelt so viel wie Task 1.'],
    speaking:['Die Fragen werden vorgelesen, deine Antwort wird live mitgeschrieben (nicht gespeichert).','Teil 2: 1 Minute Vorbereitung, dann bis zu 2 Minuten sprechen.','Aussprache kann die Seite nicht bewerten.']
  }[s.key];
  APP.append(h('div',{class:'view'}, band([stageBanner({kicker:RUN.title+' · Teil '+(RUN.si+1)+' von '+RUN.secs.length, title:SEC[s.key].name, sub:SEC[s.key].exam, big: s.time? Math.round(s.time/60)+' Min' : null, bigSub: s.time? 'Zeit für diesen Teil' : null,
    actions:h('div',{class:'row'}, h('button',{class:'btn primary', onclick:()=>{ RUN.intro=false; RUN.deadline=null; render(); }}, 'Teil starten'))}),
    h('div',{class:'howto'}, h('div',{class:'howto-ic','aria-hidden':'true'},'i'), h('div',{class:'howto-body'}, h('b',null,'So läuft es'), h('ul',null, rules.map(r=>h('li',null,r)))))])));
}
function footer(u, it){
  const s = RUN.secs[RUN.si]; const last = RUN.ui===s.units.length-1; const lastSec = RUN.si===RUN.secs.length-1;
  const f = h('div',{class:'foot run-foot'});
  f.append(RUN.ui>0 && (RUN.mode==='train' || s.key!=='listening') ? h('button',{class:'btn ghost', onclick:()=>{ stopAudio(); RUN.ui--; render(); }}, '← Zurück') : h('span'));
  const sec = TYPES[u.type].sec; const objective = sec==='reading'||sec==='listening';
  if (RUN.mode==='train' && objective && !RUN.checked[ukey(u)]){
    f.append(h('button',{class:'btn primary', onclick:()=>{ stopAudio(); checkUnit(u, it); render(); }}, 'Antwort prüfen'));
  } else {
    f.append(h('button',{class:'btn primary', onclick:()=>{ stopAudio(); stopRec(); if (!last){ RUN.ui++; render(); } else nextSection(); }}, !last ? 'Weiter →' : lastSec ? 'Auswerten' : 'Nächster Teil →'));
  }
  return f;
}
function checkUnit(u, it){
  const r = respOf(u); RUN.checked[ukey(u)] = true;
  const qs = questions(it); const c = qs.filter(x=>isRight(u.type,it,x,r)).length;
  markDone(u.type, it, c, qs.length); logAnswers(u.type, it, r); logWrong(u.type, it, r);
}
function nextSection(){
  clearTimer(); RUN.deadline=null; RUN.left=null;
  if (RUN.si < RUN.secs.length-1){ RUN.si++; RUN.ui=0; RUN.intro = RUN.mode==='exam'; render(); }
  else finishRun();
}

/* ---------- reading ---------- */
function passageView(it){
  const paras = String(it.text||'').split(/\n\n+/);
  return h('div',{class:'passage ielts-passage'}, h('h3',null, it.title||''), paras.map(p=>{ const m = p.match(/^([A-H])\s{1,3}(.*)$/s); return m ? h('p',null, h('b',{class:'para-l'}, m[1]), ' ', m[2]) : h('p',null,p); }));
}
function groupsView(u, it, startNo){
  const r = respOf(u); const checked = !!RUN.checked[ukey(u)]; let no = startNo||1;
  const box = h('div',{class:'stack ig-groups'});
  it.groups.forEach((g,gi)=>{
    const first = no, lastNo = no + g.qs.length - 1;
    const gEl = h('div',{class:'ig-group panel stack-s'}, h('div',{class:'ig-head'}, h('b',null,'Questions '+first+(lastNo>first?'–'+lastNo:'')), h('p',{class:'small'}, g.instr||'')));
    if (g.k==='match') gEl.append(h('div',{class:'ig-opts'}, g.opts.map(o=>h('div',null,o))));
    g.qs.forEach((q,qi)=>{
      const key = gi+'.'+qi; const n = no++; const x = {g,q,key};
      const ok = checked ? isRight(u.type,it,x,r) : null;
      const qEl = h('div',{class:'q ig-q'+(checked?(ok?' ok':' no'):'')});
      if (g.k==='gap'){
        const parts = String(q.q).split('___');
        const inp = h('input',{class:'ig-gap', value:r[key]||'', 'aria-label':'Antwort '+n, autocomplete:'off', autocapitalize:'off', spellcheck:'false', disabled:checked||null, oninput:e=>{ r[key]=e.target.value; saveRun(); }});
        qEl.append(h('div',{class:'qt'}, h('span',{class:'qn'}, n), ' ', parts[0], inp, parts[1]||''));
      } else if (g.k==='match'){
        const sel = h('select',{class:'ig-sel', 'aria-label':'Antwort '+n, disabled:checked||null, onchange:e=>{ r[key]=e.target.value===''?'':Number(e.target.value); saveRun(); }},
          h('option',{value:''},'–'), g.opts.map((o,oi)=>{ const lab = (o.match(/^([ivxIVX]+|[A-Z])\s/)||[])[1] || String(oi+1); const op=h('option',{value:String(oi)}, lab); if (r[key]===oi) op.selected=true; return op; }));
        qEl.append(h('div',{class:'qt ig-row'}, h('span',null, h('span',{class:'qn'}, n), ' ', q.q), sel));
      } else {
        const labels = g.k==='tfng' ? TFNG[0] : g.k==='ynng' ? TFNG[1] : null;
        const order = labels ? labels.map((_,i)=>i) : shuffledIdx(q.o.length, it.id+':'+key);
        qEl.append(h('div',{class:'qt'}, h('span',{class:'qn'}, n), ' ', q.q));
        qEl.append(h('div',{class:'opts'+(labels?' opts-row':'')}, order.map((oi,pos)=>{
          const cls = 'opt' + (checked && oi===q.a ? ' right' : checked && r[key]===oi ? ' wrong' : '');
          return h('button',{class:cls, 'aria-pressed':String(r[key]===oi), disabled:checked||null, onclick:()=>{ r[key]=oi; saveRun(); qEl.querySelectorAll('.opt').forEach((b,bi)=>b.setAttribute('aria-pressed', String(order[bi]===oi))); }},
            labels ? null : h('span',{class:'l'}, 'ABCDEFG'[pos]), h('span',null, labels ? labels[oi] : q.o[oi]));
        })));
      }
      if (checked){
        const gc = g.k==='gap' ? gapCheck(g,q,r[key]) : null;
        qEl.append(h('div',{class:'explain '+(ok?'good':'bad')}, ok ? h('b',null,'Richtig. ') : h('span',null, h('b',null,'Richtig: '), rightText(x), gc && gc.over ? ' (deine Antwort hat zu viele Wörter)' : '', '. '), q.ex||''));
      }
      gEl.append(qEl);
    });
    box.append(gEl);
  });
  return box;
}
function qOffset(){
  if (RUN.mode!=='exam') return 1;
  const s = RUN.secs[RUN.si]; let n = 1;
  for (let i=0;i<RUN.ui;i++){ const it=byId(s.units[i].type, s.units[i].id); n += questions(it).length; }
  return n;
}
function renderReading(u, it){
  const nav = RUN.mode==='exam' ? h('div',{class:'seg ig-nav'}, RUN.secs[RUN.si].units.map((x,i)=>h('button',{class:'seg-btn'+(i===RUN.ui?' on':''), onclick:()=>{ RUN.ui=i; render(); }}, 'Text '+(i+1)))) : null;
  return h('div',{class:'stack'}, nav, h('div',{class:'split ig-split'}, passageView(it), groupsView(u, it, qOffset())));
}

/* ---------- listening ---------- */
function renderListening(u, it){
  const r = respOf(u); const k = ukey(u); const exam = RUN.mode==='exam'; const checked = !!RUN.checked[k];
  const status = h('span',{class:'small muted'}, RUN.played[k] ? (exam ? 'Die Aufnahme wurde abgespielt.' : 'Du kannst die Aufnahme nochmal hören.') : 'Lies zuerst die Fragen, dann starte die Aufnahme.');
  const now = h('div',{class:'ig-now small'});
  const play = h('button',{class:'btn primary', disabled: exam && RUN.played[k] ? true : null, onclick:async()=>{
    if (exam && RUN.played[k]) return;
    RUN.played[k] = true; saveRun(); play.disabled = true; play.textContent='Läuft …'; status.textContent='Die Aufnahme läuft'+(exam?' (nur einmal).':'.');
    try { await playLines(it.lines, i=>{ now.textContent = it.lines[i][0]+' spricht …'; }); status.textContent = exam ? 'Ende der Aufnahme. Prüfe deine Antworten.' : 'Ende der Aufnahme.'; }
    catch(e){ status.textContent = e && e.code==='unsupported' ? 'Dein Browser kann keine Stimmen abspielen. Nutze Chrome, Edge oder Safari.' : 'Aufnahme gestoppt.'; }
    now.textContent=''; if (!exam){ play.disabled=false; play.textContent='▶ Nochmal hören'; } else play.textContent='Abgespielt';
  }}, RUN.played[k] ? (exam ? 'Abgespielt' : '▶ Nochmal hören') : '▶ Aufnahme starten');
  const stop = exam ? null : h('button',{class:'btn ghost', onclick:()=>{ stopAudio(); }}, 'Stopp');
  const player = h('div',{class:'panel ig-player stack-s'}, h('div',{class:'row'}, h('span',{class:'tcard-ic', svg:IC.listening}), h('div',null, h('b',null, it.title||TYPES[u.type].name), h('div',{class:'small muted'}, it.setting||''))), h('div',{class:'row'}, play, stop, status), now);
  const tr = checked || (!exam && RUN.checked[k]) ? h('details',{class:'transcript', open:true}, h('summary',null,'Transkript'), it.lines.map(l=>h('p',{class:'ln'}, h('b',null,l[0]+': '), l[2]))) : null;
  return h('div',{class:'stack'}, player, groupsView(u, it, qOffset()), tr);
}

/* ---------- writing ---------- */
function chartSVG(c){
  if (!c) return null;
  const W=640, H=320, pad={l:56,r:16,t:20,b:56}; const cols=['#5b4bff','#0e9384','#e8590c','#e0457b','#7a5af8'];
  const el = (tag, a, txt) => { const e=document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); if (txt!=null) e.textContent = txt; return e; };
  const svg = el('svg',{viewBox:`0 0 ${W} ${H}`, class:'ig-chart', role:'img'});
  const legend = series => { const lg=h('div',{class:'ig-legend'}, series.map((s,i)=>h('span',null, h('i',{style:'background:'+cols[i%cols.length]}), s.name))); return lg; };
  if (c.type==='bar' || c.type==='line'){
    const vals = c.series.flatMap(s=>s.values); const max = Math.max(...vals)*1.1 || 1; const iw=W-pad.l-pad.r, ih=H-pad.t-pad.b;
    for (let i=0;i<=4;i++){ const y=pad.t+ih-ih*i/4; svg.append(el('line',{x1:pad.l,x2:W-pad.r,y1:y,y2:y,stroke:'#e3e1f6'})); svg.append(el('text',{x:pad.l-8,y:y+4,'text-anchor':'end','font-size':11,fill:'#555a7c'}, Math.round(max*i/4*10)/10)); }
    const n = c.labels.length; const gw = iw/n;
    c.labels.forEach((l,i)=>svg.append(el('text',{x:pad.l+gw*i+gw/2,y:H-pad.b+18,'text-anchor':'middle','font-size':11,fill:'#555a7c'}, l)));
    if (c.type==='bar'){ const bw = gw*0.8/c.series.length; c.series.forEach((s,si)=>s.values.forEach((v,i)=>{ const bh=ih*v/max; svg.append(el('rect',{x:pad.l+gw*i+gw*0.1+bw*si, y:pad.t+ih-bh, width:bw-2, height:bh, rx:3, fill:cols[si%cols.length]})); })); }
    else c.series.forEach((s,si)=>{ const pts = s.values.map((v,i)=>[pad.l+gw*i+gw/2, pad.t+ih-ih*v/max]); svg.append(el('polyline',{points:pts.map(p=>p.join(',')).join(' '), fill:'none', stroke:cols[si%cols.length], 'stroke-width':2.5})); pts.forEach(p=>svg.append(el('circle',{cx:p[0],cy:p[1],r:3.5,fill:cols[si%cols.length]}))); });
    svg.append(el('text',{x:12,y:pad.t-6,'font-size':11,fill:'#555a7c'}, c.unit||''));
    return h('div',{class:'ig-chartbox'}, c.title? h('b',null,c.title):null, svg, legend(c.series));
  }
  if (c.type==='pie'){
    const pies = c.pies || [{title:c.title||'', parts:c.parts}];
    const box = h('div',{class:'ig-chartbox'}, c.title && c.pies ? h('b',null,c.title) : null); const row = h('div',{class:'ig-pies'});
    pies.forEach(p=>{ const s = el('svg',{viewBox:'0 0 220 220', class:'ig-pie'}); const tot=p.parts.reduce((a,b)=>a+b.value,0)||1; let a0=-Math.PI/2;
      p.parts.forEach((pt,i)=>{ const a1=a0+2*Math.PI*pt.value/tot; const large=a1-a0>Math.PI?1:0; const x0=110+100*Math.cos(a0), y0=110+100*Math.sin(a0), x1=110+100*Math.cos(a1), y1=110+100*Math.sin(a1);
        s.append(el('path',{d:`M110,110 L${x0},${y0} A100,100 0 ${large} 1 ${x1},${y1} Z`, fill:cols[i%cols.length], stroke:'#fff','stroke-width':2}));
        const am=(a0+a1)/2; s.append(el('text',{x:110+66*Math.cos(am), y:114+66*Math.sin(am), 'text-anchor':'middle','font-size':13,'font-weight':700, fill:'#fff'}, pt.value+'%')); a0=a1; });
      row.append(h('div',{class:'stack-s', style:'align-items:center'}, h('b',{class:'small'}, p.title||''), s)); });
    box.append(row, legend(pies[0].parts)); return box;
  }
  if (c.type==='table') return h('div',{class:'ig-chartbox tbl-wrap'}, c.title? h('b',null,c.title):null, h('table',{class:'tbl'}, h('thead',null, h('tr',null, c.columns.map(x=>h('th',null,x)))), h('tbody',null, c.rows.map(rw=>h('tr',null, rw.map(x=>h('td',null,x)))))));
  if (c.type==='process') return h('div',{class:'ig-chartbox'}, c.title? h('b',null,c.title):null, h('ol',{class:'ig-process'}, c.steps.map(s=>h('li',null,s))));
  return null;
}
function renderWriting(u, it){
  const r = respOf(u); const need = u.type==='it1' ? 150 : 250;
  const wc = h('span',{class:'wc small'}, words(r.text)+' Wörter');
  const ta = h('textarea',{class:'ig-text', rows:18, spellcheck:'false', placeholder:'Schreib deinen Text hier (auf Englisch) …', oninput:e=>{ r.text=e.target.value; const n=words(r.text); wc.textContent = n+' Wörter'+(n<need?' · noch '+(need-n)+' bis '+need:''); wc.classList.toggle('ok', n>=need); saveRun(); }}, r.text||'');
  ta.value = r.text||'';
  const nav = RUN.mode==='exam' ? h('div',{class:'seg ig-nav'}, RUN.secs[RUN.si].units.map((x,i)=>h('button',{class:'seg-btn'+(i===RUN.ui?' on':''), onclick:()=>{ RUN.ui=i; render(); }}, x.type==='it1'?'Task 1':'Task 2'))) : null;
  const left = h('div',{class:'stack'}, h('div',{class:'docbox'}, h('div',{class:'dockind'}, u.type==='it1'?'Writing Task 1 · ca. 20 Minuten':'Writing Task 2 · ca. 40 Minuten'), it.prompt), u.type==='it1' ? chartSVG(it.chart) : null);
  const right = h('div',{class:'stack'}, ta, h('div',{class:'row', style:'justify-content:space-between'}, wc, h('span',{class:'small muted'}, 'Mindestens '+need+' Wörter')));
  if (RUN.mode==='train') right.append(gradeBox(u, it, r, 'w'));
  return h('div',{class:'stack'}, nav, h('div',{class:'split'}, left, right));
}

/* ---------- speaking ---------- */
let REC = null;
function stopRec(){ if (REC){ const x=REC; REC=null; clearInterval(x.iv); try{ DICT && DICT.stop(); }catch(e){} x.done && x.done(); } }
function recordAnswer(seconds, onText, onTick){
  return new Promise(async res=>{
    stopRec(); let text=''; const t0=Date.now();
    const job = {done:()=>res(text)}; REC = job;
    if (DICT){ DICT.onFinal(e=>{ text += (text?' ':'')+e.text; onText(text, ''); }); DICT.onPartial(e=>onText(text, e.text)); DICT.onState(()=>{});
      try { await DICT.start({language:'en'}); } catch(e){ toast(e && e.code==='not_granted' ? 'Mikrofon ist nicht freigegeben.' : 'Spracherkennung geht in diesem Browser nicht. Du kannst deine Antwort eintippen.'); } }
    job.iv = setInterval(()=>{ const left = seconds - (Date.now()-t0)/1000; onTick(left); if (left<=0) stopRec(); }, 250);
  });
}
function renderSpeaking(u, it){
  const r = respOf(u); r.tx = r.tx || []; const box = h('div',{class:'stack'});
  if (u.type==='isp2'){
    const card = h('div',{class:'docbox ig-cue'}, h('div',{class:'dockind'},'Themenkarte'), h('b',null, it.card), h('p',null,'You should say:'), h('ul',null, it.bullets.map(b=>h('li',null,b))), h('p',null, it.last));
    const notes = h('textarea',{class:'ig-text', rows:5, placeholder:'Notizen (1 Minute Vorbereitung) …', oninput:e=>{ r.notes=e.target.value; }}, r.notes||''); notes.value=r.notes||'';
    const clock = h('div',{class:'ig-big-clock'}, '1:00'); const out = h('div',{class:'transcript ig-live'}, r.tx[0]||''); const btn = h('button',{class:'btn primary'}, r.tx[0] ? 'Nochmal' : 'Vorbereitung starten');
    btn.onclick = async () => {
      btn.disabled=true; sayOnce('Here is your topic. You have one minute to prepare. You can make notes.', 'airy');
      let t0=Date.now(); await new Promise(res=>{ const iv=setInterval(()=>{ const l=60-(Date.now()-t0)/1000; clock.textContent=fmtTime(l); if (l<=0){ clearInterval(iv); res(); } }, 250); REC={iv, done:res}; });
      sayOnce('Now, please start speaking. You have up to two minutes.', 'airy');
      const fl = {t0:Date.now()};
      r.tx[0] = await recordAnswer(120, (t,p)=>{ out.textContent = t+(p?' '+p:''); }, l=>{ clock.textContent=fmtTime(l); });
      r.fl = [{secs:(Date.now()-fl.t0)/1000, words:words(r.tx[0])}]; clock.textContent='Fertig'; btn.disabled=false; btn.textContent='Nochmal'; saveRun(); refresh();
    };
    const fix = h('textarea',{class:'ig-text', rows:4, placeholder:'Keine Spracherkennung? Schreib hier stichwortartig, was du gesagt hast.', oninput:e=>{ r.tx[0]=e.target.value; out.textContent=e.target.value; saveRun(); }});
    box.append(h('div',{class:'split'}, h('div',{class:'stack'}, card, notes), h('div',{class:'stack'}, h('div',{class:'panel stack-s'}, clock, h('div',{class:'row'}, btn, h('button',{class:'btn ghost', onclick:stopRec}, 'Stopp')), out), DICT? null : fix)));
  } else {
    const secs = u.type==='isp1' ? 30 : 45;
    it.qs.forEach((q,i)=>{
      const out = h('div',{class:'transcript ig-live'}, r.tx[i]||''); const clock = h('span',{class:'clock'}, fmtTime(secs));
      const btn = h('button',{class:'btn small primary', onclick:async()=>{ btn.disabled=true; await sayOnce(q, i%2?'glassy':'airy'); const t0=Date.now();
        r.tx[i] = await recordAnswer(secs, (t,p)=>{ out.textContent=t+(p?' '+p:''); }, l=>{ clock.textContent=fmtTime(l); });
        (r.fl=r.fl||[])[i] = {secs:(Date.now()-t0)/1000, words:words(r.tx[i])}; btn.disabled=false; btn.textContent='Nochmal'; saveRun(); refresh(); }}, r.tx[i]?'Nochmal':'Frage anhören und antworten');
      const typed = DICT ? null : h('input',{class:'input', placeholder:'Antwort tippen, falls das Mikrofon nicht geht', value:r.tx[i]||'', oninput:e=>{ r.tx[i]=e.target.value; saveRun(); }});
      box.append(h('div',{class:'q stack-s'}, h('div',{class:'qt'}, h('span',{class:'qn'}, i+1), ' ', q), h('div',{class:'row'}, btn, h('button',{class:'btn small ghost', onclick:stopRec}, 'Stopp'), clock), out, typed));
    });
  }
  const gslot = h('div'); const refresh = () => { if (RUN && RUN.mode==='train') gslot.replaceChildren(gradeBox(u, it, r, 's')); };
  box.append(h('p',{class:'small muted'}, 'Deine Stimme wird nur in Text umgewandelt und nicht gespeichert. Aussprache kann die Seite nicht bewerten.'), gslot); refresh();
  return box;
}

/* ---------- grading (AI where available, otherwise self-assessment) ---------- */
function wPrompt(u, it, text){
  const t1 = u.type==='it1';
  return `You are an experienced IELTS Academic Writing examiner. Assess this Writing ${t1?'Task 1':'Task 2'} response using the four public IELTS criteria (${t1?'Task Achievement':'Task Response'}, Coherence and Cohesion, Lexical Resource, Grammatical Range and Accuracy), each as a band 0-9 in whole numbers. Apply the descriptors strictly: ${t1?'without a clear overview of the main trends Task Achievement cannot exceed 5; listing every number mechanically is not an overview':'an unclear or inconsistent position or parts of the question not addressed limit Task Response to 5 or 6'}; responses under ${t1?150:250} words lose marks on the first criterion; memorised template language is penalised; text copied from the prompt does not count. When torn between two bands, give the lower one.
Task: ${it.prompt}
${t1 && it.chart ? 'Chart data (JSON): '+JSON.stringify(it.chart) : ''}
Candidate response (${words(text)} words):
"""${text}"""
Write all feedback in German, addressing the candidate as "du". Reply with only JSON like {"ta":6,"cc":6,"lr":6,"gra":6,"summary":"...","strengths":["..."],"improvements":["..."],"corrections":[{"original":"...","better":"..."}],"model":"an improved English version of the weakest paragraph (max 120 words)"}. At most 3 strengths, 4 improvements, 5 corrections.`;
}
function sPrompt(u, it, r){
  const qs = u.type==='isp2' ? [it.card+' ('+it.bullets.join('; ')+'; '+it.last+')'] : it.qs;
  return `You are an experienced IELTS Speaking examiner. Below are speech-to-text transcripts of a candidate's answers in Speaking ${u.type==='isp1'?'Part 1':u.type==='isp2'?'Part 2 (long turn, up to 2 minutes)':'Part 3'}. Ignore punctuation and small recognition errors. Assess Fluency and Coherence, Lexical Resource and Grammatical Range and Accuracy, each band 0-9 in whole numbers. Pronunciation cannot be judged from text: do not score it. Very short answers limit Fluency and Coherence (Part 1 answers should be 2-3 sentences, Part 2 should fill close to 2 minutes, Part 3 answers should be developed with reasons and examples). Speech recognition removes hesitation and fixes some errors, so be strict. When torn, give the lower band.
${qs.map((q,i)=>`Q${i+1}: ${q}\nA${i+1}: """${(r.tx||[])[i]||''}"""${r.fl&&r.fl[i]? ` (spoke for ${Math.round(r.fl[i].secs)} s, ${r.fl[i].words} words)`:''}`).join('\n')}
Write all feedback in German, addressing the candidate as "du". Reply with only JSON like {"fc":6,"lr":6,"gra":6,"summary":"...","strengths":["..."],"improvements":["..."],"corrections":[{"original":"...","better":"..."}],"model":"an improved English example answer for the weakest question (max 90 words)"}.`;
}
async function runAI(u, it, r, kind){
  const res = await SAMPLE.json(kind==='w' ? wPrompt(u,it,r.text||'') : sPrompt(u,it,r), {modelTier:'default'});
  const crit = kind==='w' ? ['ta','cc','lr','gra'] : ['fc','lr','gra'];
  const sc = {}; for (const c of crit){ const v=Number(res[c]); if (isNaN(v)) throw {code:'invalid_json'}; sc[c]=Math.max(0,Math.min(9,Math.round(v))); }
  r.ai = {sc, summary:String(res.summary||''), strengths:(res.strengths||[]).map(String).slice(0,4), improvements:(res.improvements||[]).map(String).slice(0,5), corrections:(res.corrections||[]).slice(0,6).map(c=>({o:String(c.original||''), b:String(c.better||'')})), model:String(res.model||'')};
  r.band = halfRound(crit.reduce((a,c)=>a+sc[c],0)/crit.length); r.src='ai';
}
function saveSubj(u, r){ const s=store.get('subj',{}); s[ukey(u)] = {d:Date.now(), band:r.band, src:r.src}; store.set('subj', s); const d=store.get('done',{}); d[ukey(u)] = {d:Date.now(), band:r.band}; store.set('done', d); }
function gradeBox(u, it, r, kind, onChange){
  const box = h('div',{class:'panel stack-s task-eval'});
  const crit = kind==='w' ? CRIT_W : CRIT_S;
  const draw = () => {
    box.replaceChildren(h('b',null,'Bewertung'));
    const empty = kind==='w' ? !words(r.text) : !(r.tx||[]).some(Boolean);
    if (r.ai){
      box.append(h('div',{class:'row'}, h('span',{class:'pill good'}, 'KI-Schätzung: Band '+fmtBand(r.band)), Object.entries(r.ai.sc).map(([k,v])=>h('span',{class:'pill'}, crit[k]+': '+v))),
        kind==='s' ? h('p',{class:'small muted'}, 'Aussprache ist nicht bewertet, die Spracherkennung glättet außerdem Fehler.') : null,
        r.ai.summary ? h('p',null,r.ai.summary) : null,
        r.ai.strengths.length ? h('div',null, h('b',null,'Stärken'), h('ul',null, r.ai.strengths.map(s=>h('li',null,s)))) : null,
        r.ai.improvements.length ? h('div',null, h('b',null,'Verbessern'), h('ul',null, r.ai.improvements.map(s=>h('li',null,s)))) : null,
        r.ai.corrections.length ? h('div',null, h('b',null,'Korrekturen'), h('ul',null, r.ai.corrections.map(c=>h('li',null, h('span',{style:'text-decoration:line-through;color:var(--bad)'}, c.o), ' → ', h('span',{style:'color:var(--good)'}, c.b))))) : null,
        r.ai.model ? h('details',null, h('summary',null,'Verbesserte Beispielversion'), h('p',{style:'white-space:pre-line'}, r.ai.model)) : null);
      return;
    }
    if (SAMPLE){
      const b = h('button',{class:'btn small primary', disabled:empty||null, onclick:async()=>{ b.disabled=true; b.textContent='Wird bewertet …';
        try { await runAI(u,it,r,kind); saveSubj(u,r); saveRun(); onChange&&onChange(); draw(); } catch(e){ b.disabled=false; b.textContent='Mit KI bewerten'; toast('Bewertung fehlgeschlagen. Bitte nochmal versuchen.'); } }}, 'Mit KI bewerten');
      box.append(h('div',{class:'row'}, b, h('span',{class:'small muted'}, 'Die Bewertung stammt von einer KI und ist eine Schätzung nach den öffentlichen Kriterien.')));
    }
    box.append(h('div',{class:'small muted'}, SAMPLE ? 'Oder selbst einschätzen:' : 'Schätze dich selbst ein. Lies dazu die Kriterien:'));
    box.append(h('ul',{class:'small', style:'margin:0;padding-left:18px'}, (kind==='w' ? [
      'Band 5: Aufgabe nur teilweise erfüllt, kein klarer Überblick bzw. keine klare Position, einfacher Wortschatz, viele Fehler.',
      'Band 6: Aufgabe erfüllt, Überblick oder Position vorhanden, Verknüpfung etwas mechanisch, Fehler in komplexen Sätzen.',
      'Band 7: klarer Überblick bzw. klare Position, logischer Aufbau, einige seltenere Wörter, viele fehlerfreie Sätze.',
      'Band 8: alles gut abgedeckt, flüssiger Aufbau, präziser Wortschatz, fast fehlerfrei.'] : [
      'Band 5: kurze Antworten, viele Pausen und Wiederholungen, einfache Sätze.',
      'Band 6: spricht ausführlich, verliert aber manchmal den Faden, Fehler in komplexen Sätzen.',
      'Band 7: spricht flüssig und ausführlich, nutzt seltenere Wörter und komplexe Strukturen.',
      'Band 8: spricht mühelos, präzise und fast fehlerfrei.']).map(x=>h('li',null,x))));
    box.append(h('div',{class:'rubric'}, [4,5,5.5,6,6.5,7,7.5,8,9].map(v=>h('button',{class:'btn small', 'aria-pressed':String(r.band===v), onclick:()=>{ r.band=v; r.src='self'; saveSubj(u,r); saveRun(); onChange&&onChange(); draw(); }}, fmtBand(v)))));
  };
  draw(); return box;
}

/* ================= RESULTS ================= */
function finishRun(){
  clearTimer(); stopAudio(); stopRec();
  const run = RUN; const res = {secs:{}};
  for (const s of run.secs){
    if (s.key==='reading' || s.key==='listening'){
      let c=0,n=0; for (const u of s.units){ const it=byId(u.type,u.id); const r=run.resp[ukey(u)]||{}; const qs=questions(it); const cc=qs.filter(x=>isRight(u.type,it,x,r)).length; c+=cc; n+=qs.length;
        if (run.mode==='exam' || run.checked[ukey(u)] === undefined){ /* exam answers count once at the end */ } }
      res.secs[s.key] = {c, n, band: n ? rawBand(c,n) : null};
      if (run.mode==='exam') for (const u of s.units){ const it=byId(u.type,u.id); const r=run.resp[ukey(u)]||{}; logAnswers(u.type,it,r); logWrong(u.type,it,r); }
    } else res.secs[s.key] = {band:null};
  }
  run.result = res; run.finished = true; store.set('run', null);
  VIEW='results'; RUN = run; renderResults();
}
function subjBand(sk){
  const s = RUN.secs.find(x=>x.key===sk); if (!s) return null;
  const bands = s.units.map(u=>({u, b:(RUN.resp[ukey(u)]||{}).band}));
  if (bands.some(x=>x.b==null)) return null;
  if (sk==='writing'){ const t1=bands.find(x=>x.u.type==='it1'), t2=bands.find(x=>x.u.type==='it2'); if (t1&&t2) return halfRound((t1.b+2*t2.b)/3); }
  return halfRound(bands.reduce((a,x)=>a+x.b,0)/bands.length);
}
function renderResults(keep){
  const y = keep ? window.scrollY : 0;
  renderBar(); APP.replaceChildren();
  const run = RUN; const res = run.result; const bands = {};
  for (const s of run.secs) bands[s.key] = s.key==='reading'||s.key==='listening' ? res.secs[s.key].band : subjBand(s.key);
  const keys = run.secs.map(s=>s.key); const full = keys.length===4 && keys.every(k=>bands[k]!=null);
  const overall = full ? roundOverall(SECS.reduce((a,k)=>a+bands[k],0)/4) : null;
  if (run.mode==='exam' && full && !run.saved){ const hs=store.get('history',[]); hs.push({d:Date.now(), mock:run.mock, name:run.title, bands, overall}); store.set('history', hs); run.saved=true; }
  const tiles = h('div',{class:'sec-tiles'}, keys.map(k=>h('div',{class:'stile sec-'+k, style:'cursor:default'}, h('div',{class:'stile-top'}, h('span',{class:'stile-ic', svg:IC[k]}), h('span',{class:'stile-name'}, SEC[k].name)),
    res.secs[k].n ? h('div',{class:'small muted'}, res.secs[k].c+' von '+res.secs[k].n+' richtig') : h('div',{class:'small muted'}, bands[k]!=null ? 'bewertet' : 'unten bewerten'),
    h('div',{class:'stile-foot'}, h('b',null, bands[k]!=null ? 'Band '+fmtBand(bands[k]) : 'offen')))));
  const kids = [tiles];
  for (const s of run.secs) for (const u of s.units){
    const it = byId(u.type,u.id); const r = run.resp[ukey(u)] || (run.resp[ukey(u)]={});
    if (s.key==='reading' || s.key==='listening'){
      const qs=questions(it); const c=qs.filter(x=>isRight(u.type,it,x,r)).length; run.checked[ukey(u)] = true;
      kids.push(h('details',{class:'panel review'}, h('summary',null, h('b',null, TYPES[u.type].name+' · '+(it.title||'')), ' ', h('span',{class:'pill '+(c/qs.length>=.8?'good':c/qs.length>=.6?'warn':'bad')}, c+' / '+qs.length)),
        groupsView(u, it, 1), s.key==='listening' ? h('details',{class:'transcript'}, h('summary',null,'Transkript'), it.lines.map(l=>h('p',{class:'ln'}, h('b',null,l[0]+': '), l[2]))) : null));
    } else if (run.mode==='exam'){
      const preview = s.key==='writing' ? h('div',{class:'docbox small'}, r.text || '(kein Text)') : h('div',{class:'transcript small'}, (r.tx||[]).filter(Boolean).join(' / ') || '(keine Antwort)');
      kids.push(h('div',{class:'panel stack-s'}, h('b',null, TYPES[u.type].name), preview, gradeBox(u, it, r, s.key==='writing'?'w':'s', ()=>renderResults(true))));
    }
  }
  if (run.mode==='exam' && keys.length===4 && !full) kids.push(h('p',{class:'small muted'}, 'Das Gesamtband erscheint, sobald Writing und Speaking bewertet sind.'));
  kids.push(h('div',{class:'row'}, h('button',{class:'btn primary', onclick:()=>{ RUN=null; goHome(); }}, 'Zum Hauptmenü'), h('button',{class:'btn', onclick:()=>{ RUN=null; TAB='progress'; goHome(); }}, 'Fehleranalyse ansehen')), disclaimer());
  APP.append(h('div',{class:'view'}, band([stageBanner({kicker:(run.mode==='exam'?'Ergebnis · ':'Training · ')+run.title, title: overall!=null ? 'Gesamtband '+fmtBand(overall) : keys.length===1 && bands[keys[0]]!=null ? SEC[keys[0]].name+': Band '+fmtBand(bands[keys[0]]) : run.mode==='exam' ? 'Dein Ergebnis' : 'Training beendet', sub:'Band-Werte sind Schätzungen nach den veröffentlichten Umrechnungstabellen. Gesamtband = Durchschnitt der vier Teile, auf halbe Bänder gerundet.', big: overall!=null ? fmtBand(overall) : null, bigSub: overall!=null ? 'geschätzt' : null})], true),
    band([h('div',{class:'stack'}, kids)])));
  window.scrollTo(0, y);
}

/* ---------- start ---------- */
const saved = store.get('run', null);
goHome();
if (saved && saved.secs && !saved.finished){
  const bar = h('div',{class:'resume panel row', style:'justify-content:space-between'}, h('span',null, h('b',null,'Weitermachen? '), saved.title+' ist noch offen.'),
    h('span',{class:'row'}, h('button',{class:'btn small primary', onclick:()=>{ if (saved.mode==='exam' && !runLoaded(saved)){ toast('Dieser Probetest ist gerade nicht in deinem Pass.'); return; } RUN=saved; RUN.deadline=null; VIEW='run'; render(); }}, 'Fortsetzen'), h('button',{class:'btn small ghost', onclick:()=>{ store.set('run',null); bar.remove(); }}, 'Verwerfen')));
  const first = APP.querySelector('.band:nth-child(2) .band-in'); if (first) first.prepend(bar);
}
window.addEventListener('beforeunload', ()=>{ if (VIEW==='run') saveRun(); });
})();
