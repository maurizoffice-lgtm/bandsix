/* Prepvio app layer: runs after the prototype engine (classic script, shared global scope).
   It replaces the single long home page with a tabbed dashboard, adds the app navigation,
   a personal test date, offline weakness training and progress export/import.
   Engine functions and data (POOL, MOCKS, TYPES, store, h, startRun, ...) are reused as is. */
(function(){
  const TABS = [
    {id:'start', label:'Start', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>'},
    {id:'tests', label:'Probetests', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/></svg>'},
    {id:'training', label:'Training', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>'},
    {id:'progress', label:'Fortschritt', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>'},
    {id:'more', label:'Einstellungen', ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'}
  ];
  const SECS = ['reading','listening','writing','speaking'];
  let TAB = 'start';
  try { const t = sessionStorage.getItem('prepvio.tab'); if (TABS.some(x=>x.id===t)) TAB = t; } catch(e){}
  const TABBAR = document.getElementById('tabbar');

  function setTab(id){
    TAB = id; try { sessionStorage.setItem('prepvio.tab', id); } catch(e){}
    if (VIEW==='run') return;
    renderHome(); window.scrollTo({top:0});
  }

  /* ---------- navigation ---------- */
  function navButtons(cls){
    return TABS.map(t=>h('button',{class:cls+(VIEW==='home' && TAB===t.id?' on':''), 'aria-current': VIEW==='home' && TAB===t.id ? 'page' : null, onclick:()=>{ if (VIEW!=='home'){ TAB=t.id; goHome(true); } else setTab(t.id); }},
      h('span',{class:'nav-ic', svg:t.ic}), h('span',{class:'nav-tx'}, t.label)));
  }
  const origRenderBar = renderBar;
  renderBar = function(){
    origRenderBar();
    const brand = BAR.querySelector('.brand');
    if (brand){
      brand.replaceChildren(
        h('span',{class:'logo-mk', 'aria-hidden':'true'}, h('i'),h('i'),h('i'),h('i'),h('i'),h('i')),
        h('span',{class:'logo-tx'}, 'prepvio'));
      brand.classList.add('logo');
      /* outside a run the logo leads back to the landing page (the welcome screen),
         inside a run it keeps the engine's guarded goHome */
      if (VIEW!=='run'){
        const nb = brand.cloneNode(true); /* the clone drops the engine's click listener */
        nb.addEventListener('click', ()=>window.dispatchEvent(new Event('prepvio:landing')));
        nb.setAttribute('aria-label','Zur Startseite');
        nb.title = 'Zur Startseite';
        brand.replaceWith(nb);
      }
    }
    const inRun = VIEW==='run';
    document.body.classList.toggle('in-run', inRun);
    document.body.classList.toggle('home-full', VIEW==='home');
    if (!inRun){
      BAR.querySelectorAll('.btn').forEach(b=>{ if (b.textContent==='Startseite') b.remove(); });
      const sp = BAR.querySelector('.spacer');
      const nav = h('nav',{class:'topnav', 'aria-label':'Hauptnavigation'}, navButtons('topnav-btn'));
      if (sp) sp.before(nav); else BAR.append(nav);
      /* one test per area: no switch here, the other test is picked on the landing page */
      BAR.append(h('span',{class:'exam-label', title:'Du trainierst für den TOEFL iBT'}, 'TOEFL iBT'));
      TABBAR.hidden = false; TABBAR.replaceChildren(...navButtons('tab-btn'));
    } else {
      TABBAR.hidden = true;
    }
  };

  /* ---------- helpers ---------- */
  const pct = (c,t) => t ? Math.round(c/t*100) : null;
  function secStats(sec){
    const stats = store.get('stats', {}); let c=0, t=0;
    for (const ty of TYPE_ORDER.filter(x=>TYPES[x].sec===sec)){ const s=stats[ty]; if (s && s.t){ c+=s.c; t+=s.t; } }
    const done = store.get('done', {}); let n=0, d=0;
    for (const ty of TYPE_ORDER.filter(x=>TYPES[x].sec===sec)){ const p=freePool(ty); n+=p.length; d+=p.filter(x=>done[ty+':'+x.id]).length; }
    // Writing/Speaking tasks rated 0-5 (email, disc, interview, repeat): latest rated attempt per task counts as score/5
    let sv=0, sn=0; const atts = store.get('attempts', []);
    for (const ty of TYPE_ORDER.filter(x=>TYPES[x].sec===sec && ['email','disc','interview','repeat'].includes(x))){
      const latest = {};
      for (const a of atts) if (a.type===ty && (!latest[a.id] || a.date>latest[a.id].date)) latest[a.id]=a;
      const ids = new Set([...Object.keys(latest), ...Object.keys(done).filter(k=>k.startsWith(ty+':')).map(k=>k.slice(ty.length+1))]);
      for (const id of ids){
        const a = latest[id]; let v = null;
        if (a && a.score!=null) v = a.score;
        else if (ty==='repeat' && a && a.resp && Array.isArray(a.resp.sc)){ const xs=a.resp.sc.filter(x=>x!=null); if (xs.length) v = xs.reduce((p,q)=>p+q,0)/xs.length; }
        else if (done[ty+':'+id] && done[ty+':'+id].score!=null) v = done[ty+':'+id].score;
        if (v!=null){ sv += v/5; sn++; }
      }
    }
    const tot = t + sn; const acc = tot ? Math.round((c + sv)/tot*100) : null;
    const label = [t? t+' Fragen':null, sn? sn+' bewertet':null].filter(Boolean).join(' · ');
    return {acc, q:tot, qLabel:label, done:d, total:n};
  }
  function lastExam(){ const hist = store.get('history', []); return hist.length ? hist[hist.length-1] : null; }
  function greeting(){ const hr=new Date().getHours(); return hr<5?'Gute Nacht':hr<11?'Guten Morgen':hr<18?'Hallo':'Guten Abend'; }
  function testDate(){ const s = store.get('testDate', null); if (!s) return null; const d = new Date(s); return isNaN(d) ? null : d; }
  function ring(p, label, sub){
    const v = p==null ? 0 : Math.max(0,Math.min(100,p));
    return h('div',{class:'ring-lg', style:'--p:'+v}, h('div',{class:'ring-in'}, h('b',null,label), sub? h('small',null,sub):null));
  }
  function sectionTitle(eyebrow, title, sub){
    return h('header',{class:'sec-head'}, eyebrow? h('div',{class:'eyebrow'},eyebrow):null, h('h2',null,title), sub? h('p',{class:'muted'},sub):null);
  }
  function mistakeKeys(){
    const doneM = store.get('done',{});
    return store.get('mistakes', []).filter(k=>{ const [t,id]=k.split(':'); return POOL[t] && byId(t,id) && (!isMock(t,id) || (doneM[k]||{}).mode==='exam'); });
  }

  /* Weakness training without AI: picks unseen (else least recently done) training items of the weak types. */
  function offlineTargeted(){
    const weak = weaknesses().slice(0,3);
    if (!weak.length) return null;
    const done = store.get('done', {}); const units=[]; const used=new Set();
    for (const w of weak){
      const t = w.skill.startsWith('cw-')?'cw': w.skill.startsWith('bas-')?'bas': w.skill.startsWith('lcr-')?'lcr': w.skill.startsWith('r-')?'acad':'ltalk';
      const types = t==='acad' ? ['acad','daily'] : t==='ltalk' ? ['ltalk','lconv','lann'] : [t];
      for (const ty of types){
        const pool = freePool(ty).filter(x=>!used.has(ty+':'+x.id)).sort((a,b)=>((done[ty+':'+a.id]||{}).d||0)-((done[ty+':'+b.id]||{}).d||0));
        const n = ty==='lcr'||ty==='bas' ? 5 : 1;
        pool.slice(0,n).forEach(x=>{ used.add(ty+':'+x.id); units.push({type:ty, id:x.id}); });
      }
    }
    if (!units.length) return null;
    const bySec={}; for (const u of units) (bySec[TYPES[u.type].sec] ||= []).push(u);
    const secs = SECS.filter(k=>bySec[k]).map(k=>({key:k, units:bySec[k]}));
    return {mode:'train', title:'Gezieltes Training', trainType:null, secs, si:0, ui:0, resp:{}, started:Date.now(), id:'w'+Date.now()};
  }
  async function startTargeted(btn){
    if (!weakOpen()){ paywall('Das Schwächen-Training gibt es ab dem Plus-Pass.'); return; }
    if (SAMPLE && !AI_OFF){
      btn.disabled = true; const old = btn.textContent; btn.textContent = 'Erzeuge passende Aufgaben …';
      try { startRun(await targetedSession()); return; } catch(e){ btn.disabled=false; btn.textContent=old; }
    }
    const run = offlineTargeted();
    if (run) startRun(run); else toast('Noch zu wenige Antworten. Übe erst ein paar Aufgaben im Training.');
  }

  /* ---------- plan: free sample tasks, paid mock tests and packs ----------
     Free: every training task we have, a few less in Listening and Writing. Mock tests are paid.
     What is open comes from the account's pass (server: functions/_lib/passes.ts). Mock test items
     are only delivered by the server after the pass check; a voucher code under "Einstellungen"
     redeems a pass (testers, giveaways). */
  const IC_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const FREE_LIMIT = {cw:8, daily:8, acad:4, lcr:20, lconv:6, lann:3, ltalk:3, bas:6, email:2, disc:2, repeat:8, interview:8};
  /* Prices of the 30-day passes (one-off, no subscription). Keep in sync with the landing page; a test checks this. */
  const PRICES = {basis:'14,99 €', plus:'24,99 €', addon:'11,99 €', extend:'11,99 €'};
  /* Two 30-day passes per test plus an add-on pack for pass holders (max. 10 mocks per test).
     mocks = how many mock tests (in MOCKS order) the purchase opens; the add-on adds the next 4
     the buyer does not own yet. aiTrain = AI gradings in training (mock tests are always graded). */
  const PLANS = [
    {id:'basis', name:'Basis-Pass', price:PRICES.basis, mocks:3, aiTrain:15},
    {id:'plus', name:'Plus-Pass', price:PRICES.plus, mocks:6, aiTrain:40}];
  const ADDON = {id:'addon', name:'Probetest-Paket', price:PRICES.addon, mocks:4};
  const MAX_MOCKS = 10;
  /* which purchase opens mock i: lock pill text and paywall sentence */
  const planForMock = i => { const own = PASS().owned||0;
    /* who already owns tests gets the next ones from the pack (never a test twice) */
    if (own > 0 && i >= own && i < own + ADDON.mocks) return {name:ADDON.name, pill:'Paket', where:'im '+ADDON.name};
    const p = PLANS.find(x=>i < x.mocks);
    return p ? {name:p.name, pill:'ab '+p.name.replace('-Pass',''), where:'ab dem '+p.name}
             : {name:ADDON.name, pill:'Paket', where:'im '+ADDON.name}; };
  const nTasks = () => TYPE_ORDER.reduce((a,t)=>a+trainPool(t).length,0);
  const ACC = () => window.prepvioAccount;
  function PASS(){ const a = ACC(); return (a && a.pass && a.pass('toefl')) || {active:false, mocks:0}; }
  /* any active pass: all training tasks, error book */
  function unlocked(){ return !!PASS().active; }
  /* mock i (MOCKS order) is open and its items arrived from the server */
  function mockOpen(i){ const p = PASS(); return i>=0 && (Array.isArray(p.open) ? p.open.includes(i) : !!p.active && i < (p.mocks||0)); }
  function weakOpen(){ return !!PASS().weakTraining; }
  function mockLoaded(run){ return run.secs.every(s=>s.units.every(u=>byId(u.type,u.id))); }
  function freeIds(t){
    const pool = trainPool(t); const lim = FREE_LIMIT[t];
    if (unlocked() || lim==null) return new Set(pool.map(x=>x.id));
    let n = 0; const out = new Set();
    for (const x of pool){ if (x.gen) out.add(x.id); else if (n < lim){ out.add(x.id); n++; } }
    return out;
  }
  function freePool(t){ const f = freeIds(t); return trainPool(t).filter(x=>f.has(x.id)); }
  function isFree(t,id){ return freeIds(t).has(id); }
  function freeTotals(){
    const r = {}; let free=0, all=0;
    for (const sk of SECS){ let f=0,a=0; for (const t of TYPE_ORDER.filter(x=>TYPES[x].sec===sk)){ f+=freePool(t).length; a+=trainPool(t).length; } r[sk]={free:f, all:a}; free+=f; all+=a; }
    r.free=free; r.all=all; return r;
  }

  function closePaywall(){ const m=document.getElementById('paywall'); if (m) m.remove(); document.removeEventListener('keydown', escPaywall); }
  function escPaywall(e){ if (e.key==='Escape') closePaywall(); }
  function paywall(reason){
    closePaywall();
    const plan = (name, price, desc, feats, featured, term) => h('article',{class:'plan'+(featured?' featured':'')},
      featured ? h('span',{class:'plan-flag'}, 'Beliebt') : null,
      h('h3',null,name), h('p',{class:'small muted'}, desc),
      h('div',{class:'plan-price'}, h('b',null,price), h('small',null, term || '30 Tage, einmalig, kein Abo')),
      h('ul',null, feats.map(f=>h('li',null,f))),
      h('button',{class:'btn'+(featured?' primary':''), disabled:true}, 'Bald verfügbar'));
    const m = h('div',{id:'paywall', class:'paywall', role:'dialog', 'aria-modal':'true', 'aria-labelledby':'pw-title', onclick:e=>{ if (e.target.id==='paywall') closePaywall(); }},
      h('div',{class:'paywall-card'},
        h('button',{class:'pw-close', 'aria-label':'Schließen', onclick:closePaywall}, '×'),
        h('div',{class:'eyebrow'}, 'Mehr üben'),
        h('h2',{id:'pw-title'}, reason || 'Diese Aufgabe gehört zum Basis-Pass.'),
        h('p',{class:'muted'}, 'Die Gratis-Aufgaben bleiben dauerhaft frei. Ein Pass gilt 30 Tage und endet von selbst, kein Abo. Nach jedem Probetest bekommst du dein persönliches Briefing: Band je Teil, deine teuersten Fragetypen und eine KI-Bewertung zu Writing und Speaking. Die Pässe sind bald erhältlich.'),
        h('div',{class:'plans'},
          plan('Basis-Pass', PRICES.basis, 'Niveau messen und gezielt nacharbeiten.', ['3 Probetests mit persönlichem Briefing', 'KI-Bewertung für Writing und Speaking: in den Probetests inklusive, dazu '+PLANS[0].aiTrain+' für Übungsaufgaben', 'Alle '+nTasks()+' Übungsaufgaben', 'Fehlerheft zum Wiederholen']),
          plan('Plus-Pass', PRICES.plus, 'Doppelt so viele Probetests, Training nach deinen Schwächen.', ['6 Probetests mit persönlichem Briefing', 'Alles aus dem Basis-Pass', PLANS[1].aiTrain+' statt '+PLANS[0].aiTrain+' KI-Bewertungen für Übungsaufgaben', 'Schwächen-Training mit neuen KI-Aufgaben'], true),
          plan('Probetest-Paket', PRICES.addon, 'Auch ohne Pass, gilt 30 Tage ab Kauf.', ['4 Probetests, die du noch nicht hast', 'Briefing und KI-Bewertung in jedem dieser Tests', 'Mit Plus-Pass und Paket alle '+MAX_MOCKS+' Probetests'], false, '30 Tage ab Kauf, einmalig')),
        h('p',{class:'small muted', style:'margin-top:10px'}, 'Länger üben? Jeder Pass lässt sich für '+PRICES.extend+' um 30 Tage verlängern. Vom Basis- zum Plus-Pass zahlst du nur die Differenz.'),
        h('p',{class:'small muted', style:'margin-top:14px'}, 'Du hast einen Gutscheincode? Melde dich an und löse ihn unter „Einstellungen“ ein.')));
    document.body.append(m); document.addEventListener('keydown', escPaywall);
    const c = m.querySelector('.pw-close'); if (c) c.focus();
  }

  // Gate every run in one place: mock tests need a pack, training runs keep only free tasks.
  const origStartRun = startRun;
  startRun = function(run){
    if (run && run.mode==='exam'){
      const i = MOCKS.findIndex(m=>m.id===run.mockId);
      if (!mockOpen(i)){ paywall(i>=0 ? MOCKS[i].name+' gibt es '+planForMock(i).where+'.' : 'Probetests gibt es im Pass oder im Probetest-Paket.'); return; }
      if (!mockLoaded(run)){ toast('Der Probetest wird geladen. Bitte lade die Seite einmal neu.'); return; }
    }
    /* mistake book from Basis, weakness training from Plus; mistakes are still collected for free */
    if (run && run.title==='Fehlerheft' && !unlocked()){ paywall('Das Fehlerheft gibt es ab dem Basis-Pass. Deine Fehler werden schon jetzt gesammelt.'); return; }
    if (run && /^Gezieltes /.test(run.title||'') && !weakOpen()){ paywall('Das Schwächen-Training gibt es ab dem Plus-Pass.'); return; }
    if (run && run.mode==='train' && !unlocked()){
      const secs = run.secs.map(s=>({...s, units:s.units.filter(u=>isFree(u.type,u.id))})).filter(s=>s.units.length);
      if (!secs.length){ paywall('Diese Aufgabe gehört zum Basis-Pass.'); return; }
      run = {...run, secs};
    }
    return origStartRun(run);
  };
  // A paused mock test can only go on while the pass still opens it.
  const origResumeRun = resumeRun;
  resumeRun = function(id){
    const r = getRuns().find(x=>x.id===id) || getRuns()[0];
    if (r && r.mode==='exam' && !mockLoaded(r)){ paywall('Dieser Probetest ist gerade nicht in deinem Pass.'); return; }
    return origResumeRun(id);
  };
  const origBuildTrain = buildTrain;
  buildTrain = function(type, ids){ return origBuildTrain(type, ids || freePool(type).map(x=>x.id)); };


  /* ---------- fairer Listen-and-Repeat scoring ----------
     The browser's speech recognition writes contractions, numbers and compounds its own way
     ("there's" for "there is", "health care" for "healthcare", "OK" for "okay"). Those are not
     speaking mistakes, so both texts are brought into one canonical form before comparing.
     Returns hit[] aligned with the engine's words(ref) so the existing diff display keeps working. */
  const IS_WORDS = new Set(['there','here','it','that','what','where','who','how','when','why','he','she','this','everyone','everything','someone','something','nobody','nothing','one','today','tomorrow','dinner','lunch','class','room','meeting']);
  const NT = {"can't":['can','not'],"cannot":['can','not'],"won't":['will','not'],"shan't":['shall','not'],"ain't":['is','not']};
  const SAME = {okay:'ok', alright:'all right', 'e-mail':'email', till:'until', 'til':'until', gonna:'going to', wanna:'want to', gotta:'got to', percent:'percent', cause:'because', 'cuz':'because'};
  const HOMO = [['to','too','two'],['there','their'],['for','four'],['know','no'],['right','write'],['hear','here'],['weather','whether'],['by','buy','bye'],['its','it'],['your','you'],['would','had'],['is','has'],['a','an','the'],['in','on']];
  const HOMO_MAP = {}; HOMO.forEach((g,i)=>g.forEach(w=>{ (HOMO_MAP[w] ||= new Set()).add(i); }));
  const FILLER = new Set(['uh','um','uhm','er','erm','ah','hmm','mm','mhm']);
  // Display tokens: the sentence as written (case and punctuation kept). Used by the engine's diff view.
  words = function(str){ return String(str||'').trim().split(/\s+/).filter(Boolean); };
  function subTokens(tok){
    return tok.toLowerCase().replace(/([a-z])-(?=[a-z])/g,'$1').replace(/(\d+):(\d+)/g,(m,a,b)=>a+' '+(b==='00'?'':b)).replace(/\d+/g,m=>' '+numWord(m)+' ')
      .replace(/[’‘`]/g,"'").replace(/[^a-z' ]+/g,' ').split(/\s+/).map(w=>w.replace(/^'+|'+$/g,'')).filter(Boolean);
  }
  function canon(tok){
    if (SAME[tok]) return SAME[tok].split(' ');
    if (NT[tok]) return NT[tok].slice();
    let m;
    if ((m = tok.match(/^(.+)n't$/))) return [m[1], 'not'];
    if ((m = tok.match(/^(.+)'re$/))) return [m[1], 'are'];
    if ((m = tok.match(/^(.+)'ve$/))) return [m[1], 'have'];
    if ((m = tok.match(/^(.+)'ll$/))) return [m[1], 'will'];
    if ((m = tok.match(/^(.+)'d$/))) return [m[1], 'would'];
    if ((m = tok.match(/^(.+)'m$/))) return [m[1], 'am'];
    if ((m = tok.match(/^(.+)'s$/))){ if (m[1]==='let') return ['let','us']; return IS_WORDS.has(m[1]) ? [m[1], 'is'] : [m[1]+'s']; }
    return [tok.replace(/'/g,'')];
  }
  // Rough phonetic key (Metaphone-like): words that sound alike get the same key.
  function phon(w){
    let x = w.toLowerCase().replace(/[^a-z]/g,'');
    if (!x) return '';
    x = x.replace(/^kn|^gn|^pn|^wr/, m=>m[1]).replace(/^x/,'s').replace(/^wh/,'w')
      .replace(/(.)\1+/g,'$1')
      .replace(/tch/g,'ch').replace(/t?ion\b|sion/g,'xn').replace(/dg(?=[eiy])/g,'j')
      .replace(/ph/g,'f').replace(/gh(?![aeiou])/g,'').replace(/ck/g,'k').replace(/c(?=[eiy])/g,'s').replace(/c/g,'k')
      .replace(/q/g,'k').replace(/x/g,'ks').replace(/z/g,'s').replace(/sh/g,'x').replace(/th/g,'0').replace(/ch/g,'x')
      .replace(/v/g,'f').replace(/y(?![aeiou])/g,'');
    const head = x[0]; const tail = x.slice(1).replace(/[aeiouyhw]/g,'');
    return (/[aeiou]/.test(head) ? 'a' : head) + tail;
  }
  function lev(a,b){
    if (a===b) return 0; const m=a.length, n=b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({length:n+1},(_,j)=>j);
    for (let i=1;i<=m;i++){ const cur=[i]; for (let j=1;j<=n;j++) cur[j]=Math.min(prev[j]+1, cur[j-1]+1, prev[j-1]+(a[i-1]===b[j-1]?0:1)); prev=cur; }
    return prev[n];
  }
  const PHON = new Map(); const ph = w => { let k=PHON.get(w); if (k==null){ k=phon(w); PHON.set(w,k); } return k; };
  /* How well a heard word matches the expected one, from 0 to 1. Generic rules instead of single cases:
     same word, a known homophone, the same sound written differently, or a near spelling. */
  function softEq(a,b){
    if (a===b) return 1;
    const ga = HOMO_MAP[a], gb = HOMO_MAP[b];
    if (ga && gb){ for (const g of ga) if (gb.has(g)) return 1; }
    if (a.length<2 || b.length<2) return 0;
    const pa = ph(a), pb = ph(b);
    // sounds the same: the recogniser only chose another spelling
    if (pa && pa===pb && Math.abs(a.length-b.length)<=2) return 1;
    // plural or 3rd-person "s" heard or dropped
    if (a.length>3 && b.length>3 && (a===b+'s' || b===a+'s' || a===b+'es' || b===a+'es')) return 0.75;
    const L = Math.max(a.length,b.length);
    if (L>=4 && lev(a,b)/L <= 0.2) return 0.75;               // near spelling
    if (L>=5 && pa && pb && lev(pa,pb)<=1 && lev(a,b)/L <= 0.34) return 0.5; // close in sound
    return 0;
  }
  function splitCompounds(hyp, refSet){
    const out = [];
    for (const w of hyp){
      if (refSet.has(w) || w.length<6){ out.push(w); continue; }
      let done = false;
      for (let k=3;k<=w.length-3 && !done;k++){ const a=w.slice(0,k), b=w.slice(k); if (refSet.has(a) && refSet.has(b)){ out.push(a,b); done=true; } }
      if (!done) out.push(w);
    }
    return out;
  }
  repeatScore = function(ref, said){
    const refTok = words(ref);
    const R = []; refTok.forEach((t,i)=>subTokens(t).forEach(st=>canon(st).forEach(c=>R.push({c, i}))));
    // join compounds the recogniser split apart ("health care" -> healthcare) by also offering the reverse split
    const refSet = new Set(R.map(x=>x.c));
    let H = [];
    words(said).forEach(t=>subTokens(t).forEach(st=>canon(st).forEach(c=>{ if (!FILLER.has(c)) H.push(c); })));
    if (!H.length) return {score:0, acc:0, hit:new Array(refTok.length).fill(false)};
    H = splitCompounds(H, refSet);
    // merge two heard words if together they form one reference word
    const merged = []; for (let j=0;j<H.length;j++){ if (j+1<H.length && !refSet.has(H[j]) && refSet.has(H[j]+H[j+1])){ merged.push(H[j]+H[j+1]); j++; } else merged.push(H[j]); }
    H = merged;
    const n=R.length, m=H.length;
    const d = Array.from({length:n+1},()=>new Float64Array(m+1));
    for (let i=n-1;i>=0;i--) for (let j=m-1;j>=0;j--){ const e=softEq(R[i].c,H[j]); d[i][j] = Math.max(d[i+1][j], d[i][j+1], e ? d[i+1][j+1]+e : 0); }
    const got = new Array(n).fill(0); let i=0, j=0, used=0;
    while (i<n && j<m){ const e=softEq(R[i].c,H[j]); if (e && Math.abs(d[i][j]-(d[i+1][j+1]+e))<1e-9){ got[i]=e; i++; j++; used++; } else if (d[i+1][j]>=d[i][j+1]) i++; else j++; }
    // words said in a different place still count half (meaning kept, order changed)
    const usedH = new Array(m).fill(false);
    { let i2=0, j2=0; while (i2<n && j2<m){ const e=softEq(R[i2].c,H[j2]); if (e && Math.abs(d[i2][j2]-(d[i2+1][j2+1]+e))<1e-9){ usedH[j2]=true; i2++; j2++; } else if (d[i2+1][j2]>=d[i2][j2+1]) i2++; else j2++; } }
    for (let k=0;k<n;k++){ if (got[k]) continue; const j3 = H.findIndex((w,jj)=>!usedH[jj] && softEq(R[k].c,w)>=0.75); if (j3>=0){ got[k]=0.5; usedH[j3]=true; used++; } }
    const matched = got.reduce((a,b)=>a+b,0);
    const extra = Math.max(0, m - used);
    const acc = Math.max(0, Math.min(1, (matched - extra*0.25)/n));
    const perfect = got.every(x=>x>=1) && extra===0;
    const score = perfect ? 5 : acc>=0.85 ? 4 : acc>=0.65 ? 3 : acc>=0.4 ? 2 : acc>0 ? 1 : 0;
    // a reference word counts as hit when all of its canonical parts were heard
    const hit = refTok.map((_,k)=>{ const parts = R.map((x,idx)=>x.i===k?idx:-1).filter(x=>x>=0); return parts.every(p=>got[p]>0); });
    return {score, acc, hit};
  };

  // Tell the speech recogniser which sentence is expected, so it can prefer the matching alternative.
  const origPlay = play;
  play = function(lines){
    try {
      const u = (VIEW==='run' && RUN) ? curUnit() : null;
      window.prepvioDictHint = u && u.type==='repeat' ? (lines||[]).map(l=>l.text).join(' ') : null;
    } catch(e){ window.prepvioDictHint = null; }
    return origPlay.apply(this, arguments);
  };

  /* ---------- views ---------- */
  function resumeBar(){
    const rs = getRuns().slice(0,6); if (!rs.length) return null;
    return h('div',{class:'resume-list'}, rs.map(saved=>{
      const s0 = saved.secs[Math.min(saved.si, saved.secs.length-1)];
      return h('div',{class:'resume'},
        h('div',{class:'resume-ic', svg:IC.play}),
        h('div',{style:'flex:1;min-width:180px'}, h('b',null,'Weitermachen: '+saved.title), h('div',{class:'small muted'}, SEC[s0.key].name+', Aufgabe '+(saved.ui+1)+' von '+s0.units.length+(saved.secLeft!=null? ' · Restzeit '+fmt(saved.secLeft):''))),
        h('div',{class:'row'}, h('button',{class:'btn primary', onclick:()=>resumeRun(saved.id)},'Fortsetzen'), h('button',{class:'btn ghost', onclick:()=>{ dropRun(saved.id); renderHome(); }},'Verwerfen')));
    }));
  }

  function viewStart(){
    const out = [];
    const ex = lastExam();
    const td = testDate();
    const band = ex && ex.overall!=null ? ex.overall.toFixed(1) : '–';
    // hero
    let countdown;
    if (td){
      const ms = td - Date.now(); const days = Math.max(0, Math.ceil(ms/864e5));
      countdown = h('div',{class:'hero-count'},
        h('div',{class:'eyebrow'}, 'Testtermin'),
        h('div',{class:'big'}, ms>0 ? days : '🎯', ms>0 ? h('small',null, days===1?' Tag':' Tage') : null),
        h('div',{class:'small'}, td.toLocaleDateString('de-DE',{weekday:'short', day:'numeric', month:'long', year:'numeric'})+(td.getHours()? ' · '+td.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}) : '')),
        h('button',{class:'link-btn', onclick:()=>{ store.set('testDate', null); renderHome(); }}, 'Termin ändern'));
    } else {
      const inp = h('input',{type:'date', class:'date-in', 'aria-label':'Datum deines Tests', min:new Date().toISOString().slice(0,10)});
      countdown = h('div',{class:'hero-count'},
        h('div',{class:'eyebrow'}, 'Testtermin'),
        h('p',{class:'small'}, 'Trag dein Datum ein, dann zählt der Trainer für dich herunter.'),
        h('div',{class:'row'}, inp, h('button',{class:'btn small', onclick:()=>{ if (!inp.value) return toast('Bitte ein Datum wählen.'); store.set('testDate', inp.value+'T09:00'); renderHome(); }}, 'Speichern')));
    }
    out.push(h('section',{class:'dash-hero'},
      h('div',{class:'aurora', 'aria-hidden':'true'}, h('b'),h('b'),h('b')),
      h('div',{class:'dash-hero-main'},
        h('div',{class:'eyebrow'}, greeting()),
        h('h1',null, ex ? 'Weiter Richtung Zielband.' : unlocked() ? 'Bereit für deinen ersten Probetest?' : 'Lerne jeden Aufgabentyp kennen.'),
        h('p',{class:'lead'}, ex ? `Dein letzter Probetest: ${ex.title}. Trainiere jetzt gezielt die Aufgabentypen, die dich am meisten kosten.` : unlocked() ? 'Ein kompletter Probetest zeigt dir in 85 Minuten, wo du stehst. Danach trainierst du gezielt deine Schwächen.' : `${freeTotals().free} Gratis-Aufgaben aus allen vier Teilen, jede mit Lösung und Erklärung auf Deutsch. Wenn du bereit bist, misst du dich in einem Probetest in voller Länge.`),
        h('div',{class:'row'},
          unlocked()
            ? h('button',{class:'btn primary lg', onclick:()=>{ const m = MOCKS.find(m=>!store.get('history',[]).some(x=>x.title && (x.title===m.name || x.title.startsWith(m.name+' ·')))) || MOCKS[0]; startRun(buildMock(m)); }}, ex ? 'Nächsten Probetest starten' : 'Probetest starten')
            : h('button',{class:'btn primary lg', onclick:()=>setTab('training')}, 'Jetzt üben'),
          unlocked()
            ? h('button',{class:'btn glass lg', onclick:()=>setTab('training')}, 'Zum Training')
            : h('button',{class:'btn glass lg', onclick:()=>setTab('tests')}, 'Probetests ansehen'))),

      h('div',{class:'dash-hero-side'},
        h('div',{class:'hero-band'}, h('div',{class:'eyebrow'}, 'Geschätztes Band'), h('div',{class:'big'}, band), h('div',{class:'small'}, ex && ex.overall!=null ? '≈ '+CONC[ex.overall]+' von 120' : 'nach deinem ersten Probetest')),
        countdown)));

    // resume
    { const rb = resumeBar(); if (rb) out.push(rb); }

    // recommendations
    const mist = mistakeKeys(); const weak = weaknesses();
    const recs = [];
    if (weak.length){
      const b = h('button',{class:'btn primary small', onclick:()=>startTargeted(b)}, 'Gezielt üben');
      recs.push(h('article',{class:'rec'}, h('div',{class:'rec-tag bad'}, 'Schwäche'), h('h3',null, SKILL_DE[weak[0].skill]||weak[0].skill), h('p',{class:'muted small'}, Math.round(weak[0].acc*100)+' % richtig bei den letzten Antworten. Der Trainer stellt dir passende Aufgaben zusammen.'), b));
    }
    if (mist.length) recs.push(h('article',{class:'rec'}, h('div',{class:'rec-tag warn'}, 'Fehlerheft'), h('h3',null, mist.length+' Aufgaben zum Wiederholen'), h('p',{class:'muted small'}, 'Sie verschwinden, sobald du sie besser löst.'), h('button',{class:'btn small', onclick:()=>startRun(buildMistakeRun())}, 'Fehler wiederholen')));
    const done = store.get('done', {});
    const nextType = TYPE_ORDER.map(t=>({t, open: freePool(t).filter(x=>!done[t+':'+x.id]).length, n: freePool(t).length})).filter(x=>x.open>0).sort((a,b)=>(b.open/b.n)-(a.open/a.n))[0];
    if (nextType) recs.push(h('article',{class:'rec'}, h('div',{class:'rec-tag'}, SEC[TYPES[nextType.t].sec].name), h('h3',null, TYPES[nextType.t].name), h('p',{class:'muted small'}, nextType.open+' von '+nextType.n+' Aufgaben noch offen.'), h('button',{class:'btn small', onclick:()=>startRun(buildTrain(nextType.t))}, 'Jetzt üben')));
    if (recs.length){ out.push(sectionTitle('Heute', 'Empfohlen für dich')); out.push(h('div',{class:'recs'}, recs)); }

    // section tiles
    out.push(sectionTitle('Überblick', 'Deine vier Teile'));
    out.push(h('div',{class:'sec-tiles'}, SECS.map(sk=>{
      const s = secStats(sk);
      return h('button',{class:'stile sec-'+sk, onclick:()=>{ setTrainSec(sk); setTab('training'); }},
        h('div',{class:'stile-top'}, h('span',{class:'stile-ic', svg:SEC[sk].ic}), h('span',{class:'stile-name'}, SEC[sk].name)),
        ring(s.acc, s.acc==null?'–':s.acc+'%', s.q? 'richtig' : (s.done? 'unbewertet':'noch offen')),
        h('div',{class:'stile-foot'}, h('div',{class:'meter'}, h('i',{style:'width:'+(s.total? s.done/s.total*100:0)+'%'})), h('span',{class:'small muted'}, s.done+' / '+s.total+' Aufgaben'+(s.qLabel? ' · '+s.qLabel : ''))));
    })));
    out.push(...aboutBlocks());
    return out;
  }

  /* ---------- start page: test structure, scoring, what Prepvio offers ---------- */
  function aboutBlocks(){
    const out = [];
    const PARTS = [
      ['reading','50 Fragen · ca. 27–30 Min · adaptiv','Complete the Words · Read in Daily Life · Read an Academic Passage'],
      ['listening','47 Fragen · ca. 18–29 Min · adaptiv','Choose a Response · Conversation · Announcement · Academic Talk'],
      ['writing','12 Aufgaben · 23 Min','Build a Sentence · Write an Email (7 Min) · Academic Discussion (10 Min)'],
      ['speaking','11 Aufgaben · ca. 8 Min','Listen and Repeat (7 Sätze) · Take an Interview (4 × 45 s)']];
    out.push(sectionTitle('Der Test', 'So ist der Test aufgebaut', 'Vier Teile, elf Aufgabentypen, insgesamt rund 90 Minuten. Reading und Listening passen sich an: Wer im ersten Block gut ist, bekommt einen schwereren zweiten Block.'));
    out.push(h('div',{class:'about-parts'}, PARTS.map(([k,meta,types],i)=>h('div',{class:'about-part sec-'+k},
      h('span',{class:'about-num'}, '0'+(i+1)), h('h3',null, SEC[k].name), h('b',null, meta), h('p',null, types)))));
    // scoring
    const bands = [6,5.5,5,4.5,4,3.5,3,2.5,2];
    const pctOf = {6:97,5.5:92,5:85,4.5:77,4:68,3.5:58,3:48,2.5:38,2:28};
    out.push(sectionTitle('Bewertung', 'Bänder 1 bis 6 und was sie bedeuten', 'Jeder Teil bekommt ein Band von 1 bis 6 in halben Schritten. Das Gesamtband ist der Durchschnitt der vier Teile, auf halbe Bänder gerundet.'));
    out.push(h('div',{class:'about-grid'},
      h('div',{class:'panel tbl-wrap item-list'}, h('table',null,
        h('thead',null, h('tr',null, ['Band','Niveau','Alte Skala 0–120','Im Trainer nötig'].map(x=>h('th',null,x)))),
        h('tbody',null, bands.map(b=>h('tr',{class: b>=5?'about-hi':null}, h('td',null, h('b',null, b.toFixed(1).replace('.',','))), h('td',null, CEFR(b)), h('td',null, CONC[b]), h('td',null, 'ab '+pctOf[b]+' % richtig'))))),
        h('p',{class:'small muted', style:'margin-top:10px'}, 'Niveau und alte Skala laut ETS. Die Prozentwerte sind die bewusst strenge Umrechnung dieses Trainers für Reading und Listening: ETS veröffentlicht keine Umrechnungstabelle. Writing und Speaking werden je Aufgabe mit 0 bis 5 bewertet.')),
      h('div',{class:'stack'},
        h('div',{class:'panel stack-s'}, h('b',null,'Einzelne Teile auf der alten Skala (0–30), laut ETS'),
          h('div',{class:'tbl-wrap'}, h('table',null,
            h('thead',null, h('tr',null, ['Band','Reading','Listening','Writing','Speaking'].map(x=>h('th',null,x)))),
            h('tbody',null, [['6','29–30','28–30','29–30','28–30'],['5,5','27–28','26–27','27–28','27'],['5','24–26','22–25','24–26','25–26']].map(r=>h('tr',null, r.map((c,i)=>h('td',null, i? c : h('b',null,c))))))))),
        h('div',{class:'callout'}, h('b',null,'Was Unis meist verlangen: '), 'Viele Master-Programme in Großbritannien wollen rund 100 bis 110 Punkte auf der alten Skala, also ungefähr Band 5 bis 5,5 (C1), oft mit Mindestwerten pro Teil. Maßgeblich ist immer die Vorgabe der jeweiligen Uni.'))));
    // value proposition
    const nItems = TYPE_ORDER.reduce((a,t)=>a+trainPool(t).length, 0);
    const FT = freeTotals();
    const AI = SAMPLE && !AI_OFF;
    const SELF_RATE = 'Beim Sprechen misst der Trainer dein Tempo, wie schnell du anfängst und wie lange du pausierst. Die Aussprache wird nicht bewertet.';
    const FEAT = [
      ['⏱','Probetests in voller Länge', MOCKS.length+' Probetests mit genau dem Umfang des echten Tests: Reading 50 Fragen, Listening 47, Writing 12, Speaking 11. Die Zeit läuft wie in der Prüfung, jede Aufnahme spielt nur einmal, und am Ende bekommst du ein geschätztes Band von 1 bis 6 pro Teil. Keine Probetest-Aufgabe kommt im Training vor, du kennst also keine Frage vorher. Probetests sind in den Pässen enthalten.'],
      ['◎','Training für alle elf Aufgabentypen', nItems+' eigene Übungsaufgaben, davon '+FT.free+' gratis, auf dem Niveau des schwereren zweiten Testblocks (C1 bis C2). Nach „Antwort prüfen“ siehst du die Lösung und auf Deutsch, warum sie stimmt und warum die naheliegende Falle falsch ist.'+(AI ? ' Weitere Aufgaben desselben Typs erstellt die KI auf Knopfdruck.' : '')],
      AI ? ['✎','Writing und Speaking mit KI-Bewertung', 'Eine KI bewertet E-Mail, Diskussionsbeitrag und Interviewantworten mit 0 bis 5 Punkten, angelehnt an die von ETS veröffentlichten Kriterien. Du bekommst Korrekturen und eine verbesserte Fassung deiner Antwort. '+SELF_RATE]
         : ['✎','Writing und Speaking selbst bewerten', 'Du bewertest E-Mail, Diskussionsbeitrag und Interviewantworten Kriterium für Kriterium mit 0 bis 5 Punkten, angelehnt an die von ETS veröffentlichten Kriterien. '+SELF_RATE],
      ['⚑','Fehlerheft und Schwächen-Training', 'Jede geprüfte Antwort wird einem Fragetyp zugeordnet, zum Beispiel Inferenz, Vokabel oder Detail. Aus deinen letzten 30 Antworten je Fragetyp ermittelt der Trainer deine drei schwächsten und stellt dazu Aufgaben zusammen, bevorzugt solche, die du noch nicht bearbeitet hast. Ins Fehlerheft kommen kurze Aufgaben schon bei einem Fehler, lange (ab 5 Fragen) unter 80 % richtig. Das Fehlerheft ist ab dem Basis-Pass enthalten, das Schwächen-Training ab dem Plus-Pass.'],
      ['✦','Formulierungshilfen und Kriterien', 'Bei E-Mail, Diskussion und Interview stehen englische Wendungen direkt neben der Aufgabe, nach Zweck sortiert, etwa „begründen“ oder „Beispiel bringen“. Bei allen Aufgaben, die mit 0 bis 5 Punkten bewertet werden (E-Mail, Diskussion, Nachsprechen, Interview), siehst du, worauf es für 4 und 5 Punkte ankommt.'],
      ['↻','Fortschritt bleibt gespeichert', 'Jede Antwort wird sofort in diesem Browser gespeichert. Unter „Fortschritt“ siehst du Trefferquoten je Teil, deine Bewertungen und frühere Versuche. Unter „Einstellungen“ exportierst du alles als Datei und liest es auf einem anderen Gerät wieder ein.']];
    out.push(sectionTitle('Prepvio', 'Was dir dieser Trainer bringt'));
    out.push(h('div',{class:'about-feat'}, FEAT.map(([ic,t,d])=>h('div',{class:'about-f'}, h('span',{class:'about-ic'}, ic), h('h3',null,t), h('p',null,d)))));
    out.push(h('p',{class:'small muted', style:'margin-top:14px'}, 'Unabhängiges Übungsangebot, nicht mit ETS verbunden und von ETS weder unterstützt noch genehmigt. Alle Aufgaben sind eigene Übungsinhalte, Bänder sind Schätzungen.'));
    out.push(...offerList());
    return out;
  }

  /* Vorlese-Werkzeug: reads text the user pastes in (own copy), one time, with male/female voices. No content included. */
  function readerPanel(){
    const R = {text:'', acc:'US', def:'W'};
    const VM = {US:{M:'buttery',W:'rounded'}, GB:{M:'buttery',W:'airy'}, AU:{M:'glassy',W:'airy'}};
    const ta = h('textarea',{rows:6, style:'width:100%', placeholder:'Text hier einfügen. Bei Gesprächen jede Zeile mit M: oder W: beginnen, zum Beispiel\nW: Hi, can I help you?\nM: Yes, I am looking for the library.', oninput:e=>{ R.text=e.target.value; }});
    const acc = h('select',{onchange:e=>{ R.acc=e.target.value; }}, h('option',{value:'US'},'Amerikanisch'), h('option',{value:'GB'},'Britisch'), h('option',{value:'AU'},'Australisch'));
    const def = h('select',{onchange:e=>{ R.def=e.target.value; }}, h('option',{value:'W'},'Frauenstimme'), h('option',{value:'M'},'Männerstimme'));
    const st = h('span',{class:'small muted'},'');
    const go = h('button',{class:'btn primary', onclick:()=>{
      const lines = R.text.split(/\n+/).map(x=>x.trim()).filter(Boolean).map(x=>{ const m=x.match(/^([MW])\s*[:：]\s*(.*)$/i); const g=m?m[1].toUpperCase():R.def; return {text:(m?m[2]:x), voice:VM[R.acc][g]}; }).filter(l=>l.text);
      if (!lines.length){ toast('Bitte erst einen Text einfügen.'); return; }
      stopAudio(); st.textContent='Spricht …'; go.disabled=true;
      play(lines).then(()=>{ st.textContent='Fertig'; }).catch(e=>{ st.textContent=(e&&e.code==='stopped')?'Gestoppt':'Audio nicht möglich'; }).finally(()=>{ go.disabled=false; });
    }}, 'Einmal vorlesen');
    const stop = h('button',{class:'btn ghost', onclick:()=>{ stopAudio(); st.textContent='Gestoppt'; go.disabled=false; }}, 'Stopp');
    return h('div',{class:'panel stack-s'}, h('div',{class:'eyebrow'},'Vorlese-Werkzeug'),
      h('p',{class:'small muted'},'Füge einen Text ein, den du selbst vorliegen hast, und lass ihn dir einmal vorlesen, wie im Listening. Mit M: und W: am Zeilenanfang sprechen Mann und Frau mit eigenen Stimmen. Der Trainer enthält selbst keine ETS-Texte.'),
      ta, h('div',{class:'row',style:'align-items:center;gap:10px;flex-wrap:wrap'}, h('span',{class:'small muted'},'Akzent'), acc, h('span',{class:'small muted'},'Zeilen ohne M:/W:'), def, go, stop, st));
  }

  function viewTests(){
    const out = [sectionTitle('Probetests', 'Unter echten Bedingungen', 'Reading 50 Fragen · Listening 47 · Writing 12 · Speaking 11. Timer nach offiziellen Vorgaben, Audio nur einmal, Auswertung am Ende. Diese Aufgaben kommen im Training nicht vor.')];
    if (!PASS().mocks) out.push(h('div',{class:'offer'},
      h('div',null, h('div',{class:'eyebrow'}, 'Pässe'), h('h3',null,'Probetests mit persönlichem Briefing, ab '+PRICES.addon+'.'), h('p',{class:'muted'}, 'Ein Probetest misst dich in voller Länge, mit Timer. Danach zeigt dir dein Briefing das Band je Teil, deine teuersten Fragetypen und eine KI-Bewertung zu Writing und Speaking. Probetests gibt es im Pass oder einzeln im Probetest-Paket. Die Pässe sind bald erhältlich.')),
      h('button',{class:'btn primary', onclick:()=>paywall('Probetests gibt es im Pass oder im Probetest-Paket.')}, 'Angebote ansehen')));
    const hist = store.get('history', []);
    out.push(h('div',{class:'mock-grid'}, MOCKS.map((m,i)=>{
      const open = mockOpen(i);
      const last = hist.slice().reverse().find(x=>x.title && (x.title===m.name || x.title.startsWith(m.name+' ·')));
      const kn = knownInMock(m);
      return h('article',{class:'mock'},
        h('div',{class:'mock-art', 'aria-hidden':'true'}, h('span',null, m.art||m.id)),
        h('div',{class:'mock-body'},
          h('div',{class:'row', style:'justify-content:space-between'}, h('h3',null,m.name), h('span',{class:'row', style:'gap:6px'}, open ? null : h('span',{class:'pill lock'}, h('span',{svg:IC_LOCK}), planForMock(i).pill), h('span',{class:'pill'}, m.mins||'ca. 85 Min'))),
          m.note ? h('p',{class:'small muted'}, m.note) : null,
          last && last.overall!=null ? h('p',{class:'small'}, 'Zuletzt: ', h('b',null,'Band '+last.overall.toFixed(1)), h('span',{class:'muted'}, ' · '+new Date(last.date).toLocaleDateString('de-DE'))) : h('p',{class:'small muted'}, 'Noch nicht gemacht.'),
          kn.length ? h('div',{class:'stack-s'}, h('p',{class:'small', style:'color:var(--warn)'}, kn.length+' Aufgaben kennst du schon aus früheren Übungen.'), (SAMPLE && !AI_OFF) ? (()=>{ const b=h('button',{class:'btn small', onclick:async()=>{ b.disabled=true; try{ const n=await refreshMock(m, name=>{ b.textContent='Ersetze '+name+' …'; }); toast(n+' bekannte Aufgaben ersetzt'); renderHome(); }catch(e){ b.disabled=false; b.textContent='Bekannte durch neue ersetzen (KI)'; toast('Ersetzen hat nicht ganz geklappt, klick nochmal für den Rest.'); renderHome(); } }}, 'Bekannte durch neue ersetzen (KI)'); return b; })() : null) : h('p',{class:'small', style:'color:var(--good)'}, 'Alle Aufgaben sind für dich neu.'),
          open ? h('button',{class:'btn primary', onclick:()=>startRun(buildMock(m))}, 'Kompletten Test starten')
               : h('button',{class:'btn primary', onclick:()=>paywall(m.name+' gibt es '+planForMock(i).where+'.')}, h('span',{class:'btn-ic', svg:IC_LOCK}), 'Freischalten im '+planForMock(i).name),
          open ? h('div',{class:'mock-parts'}, SECS.map(k=>h('button',{class:'chip-btn sec-'+k, onclick:()=>startRun(buildMock(m,k))}, h('span',{svg:SEC[k].ic}), SEC[k].name)))
               : h('div',{class:'mock-parts'}, SECS.map(k=>h('span',{class:'chip-btn sec-'+k, style:'cursor:default'}, h('span',{svg:SEC[k].ic}), SEC[k].name)))));
    })));
    { const done = getResults().slice(0,12);
      if (done.length) out.push(h('div',{class:'panel stack-s'}, h('div',{class:'eyebrow'},'Abgeschlossene Probetests'),
        done.map(r=>h('div',{class:'row', style:'justify-content:space-between;align-items:center;gap:10px'},
          h('div',null, h('b',null,r.title), h('div',{class:'small muted'}, new Date(r.finished).toLocaleString('de-DE'))),
          h('button',{class:'btn small', onclick:()=>openResult(r.id)}, 'Ergebnisse ansehen'))))); }
    out.push(readerPanel());
    out.push(h('div',{class:'callout'}, h('b',null,'Tipp: '), 'Plane für einen kompletten Test 85 Minuten ohne Unterbrechung ein und nutze Kopfhörer. Du kannst jederzeit ins Hauptmenü und später fortsetzen.'));
    return out;
  }

  /* What each part looks like in the real test and what each task type trains (from Prepvio). */
  const SEC_INFO = {
    reading: {exam:'50 Fragen · ca. 27–30 Min · adaptiv',
      text:'Reading beginnt mit einem Startblock. Je nachdem, wie gut du dort bist, folgt ein leichterer oder schwererer zweiter Block. Den größten Anteil hat Complete the Words mit rund 30 Lücken, dazu kommen kurze Alltagstexte und ein akademischer Text.',
      tip:'Complete the Words zuerst zügig lösen: Dort holst du die meisten Punkte pro Minute. Bei langen Texten nicht festbeißen.'},
    listening: {exam:'47 Fragen · ca. 18–29 Min · adaptiv',
      text:'Auch Listening passt sich deinem Niveau an. Du hörst jede Aufnahme nur einmal, mit Akzenten aus den USA, Großbritannien und Australien. Die meisten Fragen sind kurze Reaktionen (Choose a Response), dazu kommen Gespräche, Durchsagen und Ausschnitte aus Vorlesungen.',
      tip:'Kein Zurückspulen: Notiere zwei, drei Stichworte und achte auf Signalwörter wie but, actually oder instead.'},
    writing: {exam:'12 Aufgaben · 23 Min',
      text:'Zuerst baust du zehn Sätze aus Wortgruppen (Build a Sentence). Danach schreibst du eine E-Mail in 7 Minuten und einen Beitrag zu einer Online-Diskussion in 10 Minuten. E-Mail und Diskussion werden je mit 0 bis 5 bewertet.',
      tip:'E-Mail: alle drei Punkte abhaken. Diskussion: klare Position, Bezug auf einen Beitrag, neues Argument mit Beispiel.'},
    speaking: {exam:'11 Aufgaben · ca. 8 Min',
      text:'Du sprichst sieben Sätze nach, die immer länger werden, und beantwortest vier Interviewfragen mit je 45 Sekunden Sprechzeit und ohne Vorbereitungszeit. Jede Antwort wird mit 0 bis 5 bewertet.',
      tip:'Bei Listen and Repeat zählt Vollständigkeit. Im Interview sofort anfangen und die 45 Sekunden nutzen.'}
  };
  const TRAINS = {
    cw:'Wortschatz, Rechtschreibung und Grammatik im Zusammenhang. Du erkennst aus dem Kontext, welches Wort passt, und schreibst es korrekt zu Ende.',
    daily:'Schnelles, gezieltes Lesen: den Zweck eines Textes erkennen, Details finden und zwischen den Zeilen lesen.',
    acad:'Akademisches Lesen: Hauptidee, Details, Schlussfolgerungen, Wortbedeutung im Kontext und warum der Autor etwas erwähnt.',
    lcr:'Natürlich reagieren: Du verstehst Absicht und Tonfall eines Satzes, auch wenn die passende Antwort indirekt ist.',
    lconv:'Gesprächen folgen: Problem, Lösung und nächster Schritt, auch bei Umgangssprache und schnellem Tempo.',
    lann:'Durchsagen verstehen: Zweck und wichtige Details wie Zeiten, Orte und Änderungen.',
    ltalk:'Vorlesungen folgen: Hauptthema, Aufbau, Beispiele und die Haltung des Sprechers erkennen.',
    bas:'Satzbau: Wortstellung, Fragen und Nebensätze sicher bilden, und die Wortgruppe erkennen, die nicht passt.',
    email:'Zielgerichtet schreiben: alle Punkte abdecken, den passenden Ton treffen und unter Zeitdruck klar gliedern.',
    disc:'Argumentieren: eine klare Position beziehen, auf andere Beiträge eingehen und ein eigenes Argument mit Beispiel bringen.',
    repeat:'Genau hinhören und behalten: Du gibst immer längere Sätze vollständig und mit richtiger Satzmelodie wieder.',
    interview:'Spontan und flüssig sprechen: sofort beginnen, die Antwort gliedern und die Sprechzeit füllen.'
  };
  /* Official ETS criteria (ETS Test Overview 2026, Writing/Speaking scoring guides, score scale update). Only what ETS publishes. */
  const ETS_SEC = {
    reading: {how:'Adaptiv in zwei Blöcken: Dein Ergebnis im ersten Block bestimmt, ob der zweite Block leichter oder schwerer ist. Aus deinen Punkten wird ein Band von 1 bis 6 in halben Schritten.',
      bands:[['Band 5–5,5 (C1)','Du verstehst lange, komplexe Texte, auch Meinungen, die nur angedeutet werden.'],['Band 6 (C2)','Du verstehst ein breites Spektrum langer, komplexer Texte, auch feine Stilunterschiede und unausgesprochene Bedeutung.']]},
    listening: {how:'Adaptiv in zwei Blöcken wie Reading. Jede Aufnahme läuft nur einmal. Aus deinen Punkten wird ein Band von 1 bis 6 in halben Schritten.',
      bands:[['Band 5–5,5 (C1)','Du erkennst Haltung, Stimmung und Absicht an Hinweisen und folgst den meisten Vorlesungen und Diskussionen mühelos.'],['Band 6 (C2)','Du ziehst passende Schlüsse, auch wenn etwas nicht ausdrücklich gesagt wird.']]},
    writing: {how:'E-Mail und Diskussion werden einzeln laut ETS nach einem Raster mit 0 bis 5 bewertet. Build a Sentence verlangt einen grammatisch richtigen, passenden Antwortsatz. Daraus wird ein Band von 1 bis 6.',
      bands:[['Band 5 (C1)','Du nutzt ein breites Spektrum komplexer Satzstrukturen passend und flexibel und kannst auch starken Widerspruch diplomatisch ausdrücken.'],['Band 6 (C2)','Du beherrschst einen breiten Wortschatz sicher, auch idiomatische Wendungen.']]},
    speaking: {how:'Jeder nachgesprochene Satz und jede Interviewantwort wird einzeln laut ETS nach einem Raster mit 0 bis 5 bewertet. Daraus wird ein Band von 1 bis 6.',
      bands:[['Band 5 (C1)','Du sprichst flüssig und spontan, fast mühelos.'],['Band 6 (C2)','Du sprichst auch länger natürlich, mühelos und ohne Stocken.']]}
  };
  const ETS_TYPE = {
    email:{five:['Alle Punkte der Aufgabe klar und wirksam umgesetzt, gut ausgeführt','Abwechslungsreicher Satzbau, präzise und idiomatische Wortwahl','Durchgehend passende Umgangsformen: Höflichkeit, Ton, Aufbau, wie Bitten oder Kritik formuliert werden','Fast keine Fehler, höchstens Tippfehler, wie sie unter Zeitdruck passieren'],
      four:'Meist wirksam und gut verständlich, ausreichend ausgeführt, überwiegend passender Ton, wenige Fehler. Laut ETS-Beispiel reichen spürbare Zeitform-Fehler, um von 5 auf 4 zu fallen.'},
    disc:{five:['Relevanter, sehr klar formulierter Beitrag zur Diskussion','Gut ausgeführt mit Begründungen und/oder Beispielen','Abwechslungsreicher Satzbau, präzise und idiomatische Wortwahl','Fast keine Fehler, höchstens Tippfehler, wie sie unter Zeitdruck passieren'],
      four:'Relevanter, leicht verständlicher Beitrag, ausreichend ausgeführt, verschiedene Satzstrukturen, wenige Fehler.'},
    repeat:{five:['Der Satz wird exakt wiederholt','Vollständig verständlich'],
      four:'Bedeutung getroffen, aber nicht wortgleich: zum Beispiel ein oder zwei kleine Wörter fehlen oder sind anders, ein Wort durch ein verwandtes ersetzt, Zeitform oder Plural falsch, zwei Wörter vertauscht. Selbstkorrektur ist erlaubt.'},
    interview:{five:['Beantwortet die Frage vollständig, klar und flüssig','Gut ausgeführt und beim Thema','Natürliches Gesprächstempo mit passenden Pausen','Leicht verständlich, Satzmelodie und Betonung tragen die Bedeutung','Korrekte Grammatik und genug Wortschatz für präzise Aussagen'],
      four:'Beantwortet die Frage, gut ausgeführt, aber eventuell fehlen Verbindungswörter oder Pausen stören den Fluss etwas. Natürliche Füller wie „um“ kosten laut ETS-Beispielen keine Punkte, solange sie den Inhalt nicht stören.'}
  };
  function etsSecPanel(sk){
    const E = ETS_SEC[sk];
    return h('div',{class:'ets-crit'},
      h('div',{class:'ets-head'}, h('span',{class:'ets-badge'},'Laut ETS'), h('b',null,'So wird '+SEC[sk].name+' bewertet')),
      h('p',null, E.how),
      h('div',{class:'ets-bands'}, E.bands.map(([b,t])=>h('div',{class:'ets-band'}, h('small',null,b), h('span',null,t)))));
  }
  function etsTypeBlock(t){
    const C = ETS_TYPE[t]; if (!C) return null;
    return h('details',{class:'ets-type'}, h('summary',null,'Kriterien laut ETS: so bekommst du 5 von 5'),
      h('ul',null, C.five.map(x=>h('li',null,x))),
      h('p',{class:'small muted'}, h('b',null,'4 von 5: '), C.four));
  }
  /* Phrase kits (training only): high-level phrases, sentence starters and tips. Click inserts into the text. */
  const PHRASES = {
    email:{title:'Formulierungshilfe E-Mail', groups:[
      ['Einstieg', ['I am writing regarding …','I am reaching out about …','I hope this message finds you well.','Thank you for your prompt reply about …','Following up on our conversation last week, …']],
      ['Problem schildern', ['Unfortunately, it appears that …','I was surprised to find that …','This has caused some difficulty, as …','To make matters worse, …','As a result, I am currently unable to …']],
      ['Bitten und Fragen', ['Would it be possible to …?','I would be grateful if you could …','Could you kindly let me know …?','I was wondering whether …','Would you mind clarifying …?']],
      ['Vorschläge', ['One possible solution would be to …','Perhaps we could …','If it is convenient for you, I could …','Alternatively, …','I would be happy to … if that helps.']],
      ['Entschuldigen und abfedern', ['I apologize for any inconvenience this may cause.','I completely understand that …','I realize this is short notice, but …','I appreciate your understanding.']],
      ['Abschluss', ['Thank you in advance for your help.','I look forward to hearing from you.','Please let me know if you need any further information.','Best regards,','Kind regards,']]],
      tips:['Jeden der drei Aufgabenpunkte in einem eigenen Absatz abarbeiten und ausführen, mit Grund oder Detail.','Ton an den Empfänger anpassen: Professorin förmlich, Mitstudierende freundlich-locker.','Bitten indirekt formulieren (Would it be possible …) statt direkt (Give me …).','Satzanfänge variieren, nicht jeder Absatz mit „I“.','Am Ende kurz Zeit- und Tippfehler prüfen, dafür 30 Sekunden einplanen.']},
    disc:{title:'Formulierungshilfe Diskussion', groups:[
      ['Position beziehen', ['In my view, …','I would argue that …','From my perspective, the stronger option is …','I am inclined to agree with … because …','While both options have merit, I believe …']],
      ['Auf Beiträge eingehen', ['I agree with {A} that …','{B} raises a valid point about …','Building on {A}\'s argument, …','Unlike {B}, I think …','Although {B} is right that …, …']],
      ['Begründen und Beispiel', ['The main reason is that …','This is particularly true when …','For instance, …','A good example of this is …','Studies have shown that …','In my own experience, …']],
      ['Gegenargument einräumen', ['Admittedly, …','Some might argue that …, but …','It is true that …; nevertheless, …','That said, …']],
      ['Abschließen', ['Overall, …','For these reasons, …','Ultimately, …','This is why I believe …']]],
      tips:['Effektive Antworten haben laut ETS mindestens 100 Wörter, gut sind 120 bis 150.','Klare Position im ersten Satz.','Auf einen Beitrag mit Namen eingehen, dann ein neues Argument bringen, das noch niemand genannt hat.','Argument mit einem konkreten Beispiel oder einer Folge stützen.','Mit einem kurzen Schlusssatz enden, der die Position bestätigt.']},
    interview:{title:'Formulierungshilfe Interview', groups:[
      ['Sofort einsteigen', ['That\'s an interesting question. I\'d say …','Honestly, I think …','For me, it really depends on …, but generally …','I\'ve actually thought about this quite a bit.']],
      ['Gliedern', ['There are two main reasons. First, … Second, …','On the one hand, … On the other hand, …','What I mean is …','The main thing for me is …']],
      ['Beispiel bringen', ['For example, last year I …','A good example would be …','I remember when …','To give you an idea, …']],
      ['Abrunden', ['So overall, I\'d say …','That\'s why I believe …','In the end, …','So yes, that\'s my main point.']]],
      tips:['Sofort anfangen: Start nach höchstens 1 bis 2 Sekunden.','Die 45 Sekunden füllen: Antwort, Grund, Beispiel, kurzer Schluss.','Natürliche Füller wie „um“ sind laut ETS-Beispielen okay, lange Pausen nicht.','Phrasen nur als Einstieg nutzen. Auswendig gelernte Antworten bewertet ETS schlecht.']}
  };
  PHRASES.repeat = {title:'Tipps zum Nachsprechen', groups:[], tips:['Auf Sinneinheiten hören, nicht Wort für Wort.','Satzmelodie und Betonung nachahmen.','Lieber vollständig als schnell. Für eine 5 muss der Satz exakt stimmen.','Kleine Wörter wie the, to oder has been nicht verschlucken. Sie zählen mit.']};
  PHRASES.bas = {title:'Tipps zum Satzbau', groups:[['Muster', ['Do you know where the library is?','Could you tell me when the class starts?','I wonder whether she has finished.','Never have I seen such a crowd.','Had I known, I would have come.']]], tips:['Zuerst Subjekt und Verb finden.','Direkte Frage: Hilfsverb nach vorne.','Indirekte Frage (Do you know where …): danach normale Wortstellung, kein Hilfsverb vorne.','Nach Never, Rarely, Only after oder Not only folgt Inversion (Hilfsverb vor Subjekt).','Eine Wortgruppe bleibt meistens übrig.']};
  function helperBlock(type){
    const K = PHRASES[type]; if (!K) return null;
    const insert = type==='email' || type==='disc';
    const it = byId(type, curUnit().id); const A = it && it.posts ? it.posts[0].name : '[Name]', B = it && it.posts ? it.posts[1].name : '[Name]';
    let open = window.innerWidth > 1000; try { const v = sessionStorage.getItem('prepvio.helper'); if (v) open = v==='1'; } catch(e){}
    const det = h('details',{class:'helper', open: open ? '' : null, ontoggle:()=>{ try{ sessionStorage.setItem('prepvio.helper', det.open?'1':'0'); }catch(e){} }},
      h('summary',null, h('span',{class:'helper-ic','aria-hidden':'true'}, '✦'), ({email:'Redemittel für die E-Mail', disc:'Redemittel für die Diskussion', interview:'Redemittel für das Interview'}[type] || K.title)),
      h('div',{class:'helper-body'},
        insert ? h('p',{class:'small muted'}, 'Antippen fügt die Wendung an der Cursorposition ein.') : null,
        K.groups.map(([g,list])=>h('div',{class:'helper-group'}, h('b',null,g),
          h('div',{class:'helper-list'}, list.map(x=>{ const t=x.replace(/\{A\}/g,A).replace(/\{B\}/g,B); return insert ? h('button',{class:'phrase', type:'button', onclick:()=>insertAtCursor(APP.querySelector('textarea'), t)}, t) : h('span',{class:'phrase static'}, t); })))),
        h('div',{class:'helper-group'}, h('b',null,'Tipps'), h('ul',null, K.tips.map(t=>h('li',null,t))))));
    return det;
  }
  function insertAtCursor(ta, txt){
    if (!ta) return; const st = ta.selectionStart ?? ta.value.length, en = ta.selectionEnd ?? ta.value.length;
    const before = ta.value.slice(0,st), after = ta.value.slice(en);
    const pad = before && !/\s$/.test(before) ? ' ' : '';
    const t = txt.includes('…') ? txt.split('…')[0] : txt+' ';
    ta.value = before+pad+t+after; const pos = (before+pad+t).length; ta.focus(); ta.setSelectionRange(pos,pos);
    ta.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function phraseKit(type, menu){
    const K0 = PHRASES[type]; if (!K0) return null;
    const it = !menu && VIEW==='run' && RUN && byId(type, curUnit().id); const A = it && it.posts ? it.posts[0].name : '[Name]', B = it && it.posts ? it.posts[1].name : '[Name]';
    const K = Object.assign({}, K0, {groups: K0.groups.map(([g,l])=>[g, l.map(x=>x.replace(/\{A\}/g,A).replace(/\{B\}/g,B))])});
    const ta = () => APP.querySelector('textarea');
    return h('aside',{class:'phrase-kit'},
      h('div',{class:'pk-head'}, h('span',{class:'ets-badge'},'Hilfsblock'), h('b',null,K.title)),
      menu ? h('p',{class:'small muted'}, 'Zum Einprägen vor dem Üben. In der Aufgabe steht der Block neben dem Schreibfeld, dort fügt ein Klick die Wendung ein.') : type!=='interview' ? h('p',{class:'small muted'}, 'Klick auf eine Wendung fügt sie an der Cursorposition ein. Im echten Test gibt es keine Hilfe, also mit der Zeit weglassen.') : h('p',{class:'small muted'}, 'Zum Anschauen vor dem Sprechen. Im echten Test gibt es keine Hilfe.'),
      K.groups.map(([g,list])=>h('div',{class:'pk-group'}, h('small',null,g), h('div',{class:'pk-chips'}, list.map(x=> (type!=='interview' && !menu)
        ? h('button',{class:'pk-chip', type:'button', onclick:()=>insertAtCursor(ta(), x)}, x)
        : h('span',{class:'pk-chip static'}, x))))),
      h('div',{class:'pk-group'}, h('small',null,'Tipps'), h('ul',null, K.tips.map(t=>h('li',null,t)))));
  }
  let TRAIN_SEC = 'all';
  try { const v = sessionStorage.getItem('prepvio.trainsec'); if (v==='all' || SECS.includes(v)) TRAIN_SEC = v; } catch(e){}
  function setTrainSec(v){ TRAIN_SEC = v; try { sessionStorage.setItem('prepvio.trainsec', v); } catch(e){} }

  /* Short official scoring note for the auto-scored types (ETS Test Specifications 2026, paraphrased). */
  const ETS_POINTS = {
    cw:'ETS misst Rechtschreibung und Wortformen: Du ergänzt vorhersehbare Lücken korrekt. 1 Punkt pro Lücke.',
    daily:'ETS misst, ob du Alltagstexte, Listen und Tabellen sowie knappe Notizsprache verstehst. 1 Punkt pro Frage.',
    acad:'ETS misst Hauptidee, Details, Schlussfolgerungen, Wortbedeutung im Kontext und Textaufbau. Vorwissen ist nicht nötig. 1 Punkt pro Frage.',
    lcr:'ETS misst, ob du die wörtliche und die gemeinte Bedeutung verstehst. 1 Punkt pro Frage.',
    lconv:'ETS misst Hauptidee, Details, Schlussfolgerungen, Absicht der Sprecher und was als Nächstes passiert. 1 Punkt pro Frage.',
    lann:'ETS misst Hauptidee, Details und ob du vorhersagen kannst, was die Zuhörer tun sollen. 1 Punkt pro Frage.',
    ltalk:'ETS misst Haupt- und Nebenideen, Schlussfolgerungen und den Aufbau des Vortrags. 1 Punkt pro Frage.',
    bas:'ETS misst, ob du Satzstrukturen sicher beherrschst. 1 Punkt pro Satz, ein offizielles Raster gibt es nicht.'
  };
  function typeCard(t){
    const T=TYPES[t], sk=T.sec; const done = store.get('done', {}); const st = trainAcc(t);
    const pool = freePool(t); const nDone = pool.filter(x=>done[t+':'+x.id]).length;
    const locked = trainPool(t).length - pool.length;
    const canGen = GEN[t] && SAMPLE && !AI_OFF;
    const genBtn = canGen ? h('button',{class:'btn small ghost', title:'Neue Aufgaben von der KI schreiben lassen', onclick:async()=>{ genBtn.disabled=true; genBtn.textContent='Erzeuge …'; try{ const ids=await generate(t); toast(ids.length+' neue KI-Aufgaben erstellt'); renderHome(); }catch(e){ genBtn.disabled=false; genBtn.textContent='+ Neue (KI)'; toast('Erzeugen hat nicht geklappt, bitte nochmal versuchen.'); } }}, '+ Neue (KI)') : null;
    return h('article',{class:'tcard tcard-xl sec-'+sk},
      h('div',{class:'tcard-head'}, h('span',{class:'tcard-ic', svg:SEC[sk].ic}),
        h('span',{class:'row', style:'gap:6px'},
          st && st.t ? h('span',{class:'pill '+(st.c/st.t>=.85?'good':st.c/st.t>=.7?'warn':'bad')}, Math.round(st.c/st.t*100)+' % richtig') : null,
          (()=>{ const sa = ['email','disc','interview','repeat'].includes(t) ? subjAvg(t) : null; return sa ? h('span',{class:'pill '+(sa.avg>=4.5?'good':sa.avg>=3.5?'warn':'bad'), title:'Durchschnitt deiner letzten Bewertung je Aufgabe ('+sa.n+' bewertet)'}, 'Ø '+sa.avg.toFixed(1).replace('.',',')+' / 5 · ≈ Band '+pctBand(sa.avg/5).toFixed(1)) : null; })(),
          h('span',{class:'pill free'}, pool.length+(locked ? ' gratis' : ' Aufgaben')))),
      h('h3',null, T.name),
      h('div',{class:'tcard-txt'},
        h('div',null, h('b',null,'So läuft es'), h('p',null, T.de)),
        h('div',null, h('b',null,'Das trainierst du'), h('p',null, TRAINS[t]||'')),
        ETS_POINTS[t] ? h('div',{class:'tcard-ets'}, h('b',null,'So bewertet ETS'), h('p',null, ETS_POINTS[t])) : null),
      etsTypeBlock(t),
      PHRASES[t] ? h('details',{class:'ets-type pk-menu'}, h('summary',null,'Formulierungshilfe und Tipps'), phraseKit(t, true)) : null,
      h('div',{class:'tcard-foot'},
        h('div',{class:'meter'}, h('i',{style:'width:'+(pool.length? nDone/pool.length*100:0)+'%'})),
        h('span',{class:'small muted'}, nDone+' / '+pool.length+' erledigt')),
      locked ? h('button',{class:'lock-note', onclick:()=>paywall('Mehr Aufgaben für '+T.name)}, h('span',{svg:IC_LOCK}), (locked===1?'1 weitere Aufgabe ab dem Basis-Pass':locked+' weitere Aufgaben ab dem Basis-Pass')) : null,
      h('div',{class:'row'}, h('button',{class:'btn small primary', onclick:()=>startRun(buildTrain(t))}, 'Üben'), h('button',{class:'btn small', onclick:()=>renderType(t)}, 'Aufgaben'), genBtn));
  }

  function viewTraining(){
    const out = [sectionTitle('Training', 'Nach Aufgabentyp üben', 'Ohne Zeitdruck. Nach jeder Aufgabe siehst du die Lösung mit Erklärung auf Deutsch, beim Hören auch das Transkript.')];
    const seg = (v,label) => h('button',{class:'seg-btn'+(TRAIN_SEC===v?' on':'')+(v!=='all'?' sec-'+v:''), 'aria-pressed':String(TRAIN_SEC===v), onclick:()=>{ setTrainSec(v); renderHome(); window.scrollTo({top:0}); }}, v!=='all'? h('span',{class:'seg-dot'}):null, label);
    out.push(h('div',{class:'train-nav'}, h('div',{class:'seg seg-lg'}, seg('all','Alle Bereiche'), SECS.map(k=>seg(k, SEC[k].name)))));
    if (TRAIN_SEC==='all'){
      const mist = mistakeKeys(); const weak = weaknesses();
      const top = h('div',{class:'train-top'});
      if (mist.length) top.append(h('div',{class:'mini-card'}, h('div',null, h('b',null,'Fehlerheft'), h('div',{class:'small muted'}, mist.length+' Aufgaben zum Wiederholen')), h('button',{class:'btn small primary', onclick:()=>startRun(buildMistakeRun())}, 'Wiederholen')));
      if (weak.length){ const b=h('button',{class:'btn small', onclick:()=>startTargeted(b)}, 'Starten'); top.append(h('div',{class:'mini-card'}, h('div',null, h('b',null,'Schwächen gezielt trainieren'), h('div',{class:'small muted'}, weak.slice(0,3).map(w=>SKILL_DE[w.skill]||w.skill).join(' · '))), b)); }
      if (top.childElementCount) out.push(top);
    }
    const secs = TRAIN_SEC==='all' ? SECS : [TRAIN_SEC];
    for (const sk of secs){
      const I = SEC_INFO[sk]; const types = TYPE_ORDER.filter(t=>TYPES[t].sec===sk);
      out.push(h('section',{class:'tsec sec-'+sk, id:'sec-'+sk},
        h('div',{class:'tsec-hero'},
          h('div',{class:'aurora', 'aria-hidden':'true'}, h('b'),h('b'),h('b')),
          h('div',{class:'tsec-main'},
            h('div',{class:'stage-kicker'}, h('span',{class:'stage-dot'}), SEC[sk].de+' · '+types.length+' Aufgabentypen'),
            h('h2',null, SEC[sk].name),
            h('p',{class:'stage-sub'}, I.text)),
          h('div',{class:'tsec-side'},
            h('div',{class:'tsec-fact'}, h('small',null,'In der Prüfung'), h('b',null, I.exam)),
            h('div',{class:'tsec-fact'}, h('small',null,'Tipp'), h('span',null, I.tip)))),
        etsSecPanel(sk),
        h('div',{class:'type-grid type-grid-xl'}, types.map(typeCard))));
    }
    if (TRAIN_SEC!=='all'){
      const i = SECS.indexOf(TRAIN_SEC); const nx = SECS[(i+1)%SECS.length];
      out.push(h('div',{class:'row', style:'justify-content:space-between;margin-top:28px'},
        h('button',{class:'btn ghost', onclick:()=>{ setTrainSec('all'); renderHome(); window.scrollTo({top:0}); }}, 'Alle Bereiche anzeigen'),
        h('button',{class:'btn', onclick:()=>{ setTrainSec(nx); renderHome(); window.scrollTo({top:0}); }}, 'Weiter zu '+SEC[nx].name+' →')));
    }
    return out;
  }

  function subjAvg(t){
    const latest = {}; for (const a of store.get('attempts', [])) if (a.type===t && attScore(a)!=null && (!latest[a.id] || a.date>latest[a.id].date)) latest[a.id]=a;
    const v = Object.values(latest).map(attScore); if (!v.length) return null;
    return {avg: v.reduce((p,q)=>p+q,0)/v.length, n: v.length};
  }
  function attScore(a){
    if (a.score!=null) return a.score;
    if (a.type==='repeat' && a.resp && Array.isArray(a.resp.sc)){ const xs=a.resp.sc.filter(x=>x!=null); if (xs.length) return xs.reduce((p,q)=>p+q,0)/xs.length; }
    return null;
  }
  function subjProgress(){
    const TYPES_S = ['email','disc','repeat','interview'];
    const atts = store.get('attempts', []).filter(a=>TYPES_S.includes(a.type) && (attScore(a)!=null || (a.resp && (wordCount(a.resp.text)>0 || (a.resp.tx||[]).some(Boolean)))));
    const wrap = h('div',{class:'stack'});
    if (!atts.length){ wrap.append(h('div',{class:'panel'}, h('p',{class:'muted'},'Noch keine Writing- oder Speaking-Versuche gespeichert.'))); return wrap; }
    const rows = TYPES_S.map(t=>{
      const list = atts.filter(a=>a.type===t); if (!list.length) return null;
      const scored = list.map(attScore).filter(v=>v!=null);
      const avg = scored.length ? scored.reduce((p,q)=>p+q,0)/scored.length : null;
      const ids = new Set(list.map(a=>a.id));
      const last = Math.max(...list.map(a=>a.date));
      return h('tr',null, h('td',null, TYPES[t].name), h('td',null, list.length+' Versuche · '+ids.size+' Aufgaben'), h('td',null, scored.length+' bewertet'),
        h('td',null, avg!=null ? h('span',{class:'pill '+(avg>=4.5?'good':avg>=3.5?'warn':'bad')}, avg.toFixed(1)+' / 5 · ≈ Band '+pctBand(avg/5).toFixed(1)) : h('span',{class:'muted'},'–')),
        h('td',{class:'small muted'}, new Date(last).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})));
    }).filter(Boolean);
    wrap.append(h('div',{class:'panel tbl-wrap item-list'}, h('table',null,
      h('thead',null,h('tr',null, ['Aufgabentyp','Gemacht','Bewertet','Ø Note','Zuletzt'].map(x=>h('th',null,x)))), h('tbody',null, rows))));
    const recent = atts.slice().sort((a,b)=>b.date-a.date).slice(0,12);
    wrap.append(h('div',{class:'panel tbl-wrap item-list'}, h('b',null,'Letzte Versuche'), h('table',null, h('tbody',null, recent.map(a=>{
      const it = byId(a.type,a.id); const sc = attScore(a);
      return h('tr',null, h('td',{class:'small muted'}, new Date(a.date).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})),
        h('td',null, TYPES[a.type].name+(it? ': '+itemLabel(a.type,it):'')),
        h('td',null, sc!=null ? h('span',{class:'pill'}, (Math.round(sc*10)/10)+' / 5') : h('span',{class:'pill warn'}, a.draft?'nicht abgeschlossen':'nicht bewertet')),
        h('td',{style:'text-align:right'}, h('button',{class:'btn small ghost', onclick:()=>{ const list=attemptsFor(a.type,a.id); renderAttempt(a.type,a.id, Math.max(0,list.findIndex(x=>x.key===a.key))); }}, 'Ansehen')));
    })))));
    return wrap;
  }
  function viewProgress(){
    const out = [sectionTitle('Fortschritt', 'Wo du Punkte verlierst', 'Gezählt werden Probetests und Trainingsaufgaben, bei denen du „Antwort prüfen“ geklickt hast.')];
    out.push(progressPanel());
    out.push(sectionTitle(null, 'Writing und Speaking', 'Alle gespeicherten Versuche mit Note 0 bis 5. Listen and Repeat zählt den Durchschnitt deiner Satznoten.'));
    out.push(subjProgress());
    out.push(sectionTitle(null, 'Wiederkehrende Fehler in Writing und Speaking'));
    out.push(patternsPanel());
    const hist = store.get('history', []);
    if (hist.length){
      out.push(sectionTitle(null, 'Verlauf der Probetests'));
      out.push(h('div',{class:'panel tbl-wrap'}, h('table',null,
        h('thead',null,h('tr',null,['Datum','Test','R','L','W','S','Gesamt','≈ 0–120'].map(x=>h('th',null,x)))),
        h('tbody',null, hist.slice().reverse().map(r=>h('tr',null,
          h('td',null,new Date(r.date).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})+' '+new Date(r.date).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})),
          h('td',null,r.title), SECS.map(k=>h('td',null, r.b[k]!=null? r.b[k].toFixed(1):'–')),
          h('td',null,h('b',null, r.overall!=null? r.overall.toFixed(1):'–')), h('td',null, r.overall!=null? CONC[r.overall]:'–')))))));
    }
    return out;
  }

  function exportData(){
    const data = {app:'prepvio', version:1, exported:new Date().toISOString(), keys:{}};
    for (let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if (k && k.startsWith('toefl.')) data.keys[k]=localStorage.getItem(k); }
    const blob = new Blob([JSON.stringify(data)], {type:'application/json'});
    const a = h('a',{href:URL.createObjectURL(blob), download:'prepvio-fortschritt-'+new Date().toISOString().slice(0,10)+'.json'});
    document.body.append(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Datei gespeichert. Auf dem anderen Gerät unter „Einstellungen“ einlesen.');
  }
  function importData(file){
    const rd = new FileReader();
    rd.onload = () => {
      try{
        const data = JSON.parse(String(rd.result));
        if (!data || (data.app!=='prepvio' && data.app!=='bandsix') || typeof data.keys!=='object') throw 0;
        const keys = Object.keys(data.keys).filter(k=>k.startsWith('toefl.') && typeof data.keys[k]==='string');
        for (let i=localStorage.length-1;i>=0;i--){ const k=localStorage.key(i); if (k && k.startsWith('toefl.')) localStorage.removeItem(k); }
        for (const k of keys) localStorage.setItem(k, data.keys[k]);
        toast('Fortschritt eingelesen.'); setTimeout(()=>location.reload(), 600);
      }catch(e){ toast('Diese Datei ist keine Prepvio-Sicherung.'); }
    };
    rd.readAsText(file);
  }

  function viewMore(){
    const out = [sectionTitle('Einstellungen', 'Alles, was du umstellen kannst', 'Tempo, Stimmen, Mikrofon, Konto, Pass und deine Daten.')];
    const ACC = window.prepvioAccount;
    if (ACC && ACC.available()){ out.push(sectionTitle(null, 'Konto', 'Mit Konto ist dein Fortschritt gesichert und auf deinen Geräten verfügbar.')); out.push(ACC.panel()); }
    out.push(sectionTitle(null, 'Audio und Mikrofon', 'Tempo der Hörtexte (Standard 1,15x wie unter Muttersprachlern), Stimmen und Spracherkennung.'));
    out.push(settingsPanel());
    if (!DICT) out.push(h('p',{class:'small muted', style:'margin-top:8px'}, 'Spracherkennung gibt es in Chrome, Edge und Safari. In anderen Browsern sprichst du laut und tippst optional mit.'));
    if (ACC && ACC.available()){ out.push(sectionTitle(null, 'Pass und Gutschein', 'Was dein TOEFL-Pass enthält und bis wann er gilt.')); out.push(ACC.passPanel('toefl')); }
    out.push(sectionTitle(null, 'Daten sichern', ACC && ACC.user() ? 'Dein Fortschritt ist in deinem Konto gesichert. Zusätzlich kannst du ihn als Datei speichern.' : 'Ohne Konto liegt dein Fortschritt nur in diesem Browser. Sichere ihn als Datei, um ihn auf ein anderes Gerät mitzunehmen oder vor dem Löschen des Browserverlaufs zu schützen.'));
    const file = h('input',{type:'file', accept:'application/json,.json', hidden:true, onchange:e=>{ const f=e.target.files[0]; if (f) importData(f); }});
    let armed = false;
    const reset = h('button',{class:'btn ghost danger', onclick:()=>{
      if (!armed){ armed=true; reset.textContent='Wirklich alles löschen?'; setTimeout(()=>{ armed=false; reset.textContent='Fortschritt zurücksetzen'; }, 4000); return; }
      for (let i=localStorage.length-1;i>=0;i--){ const k=localStorage.key(i); if (k && k.startsWith('toefl.')) localStorage.removeItem(k); }
      location.reload(); }}, 'Fortschritt zurücksetzen');
    out.push(h('div',{class:'panel row'}, h('button',{class:'btn primary', onclick:exportData}, 'Fortschritt exportieren'), h('button',{class:'btn', onclick:()=>file.click()}, 'Sicherung einlesen'), file, h('span',{class:'spacer', style:'flex:1'}), reset));
    out.push(h('p',{style:'margin-top:18px'}, h('button',{class:'link-btn', onclick:()=>window.dispatchEvent(new Event('prepvio:landing'))}, '← Zur Prepvio-Startseite')));
    return out;
  }
  /* everything Prepvio offers for TOEFL, shown at the end of the Start tab */
  function offerList(){
    const FT = freeTotals();
    const out = [sectionTitle('Angebot', 'Alles, was Prepvio für den TOEFL bietet', 'Jeder Pass gilt 30 Tage und endet von selbst, kein Abo. Die Pässe sind bald erhältlich.')];
    const row = (name, price, desc, cur) => h('div',{class:'panel offer-row'+(cur?' offer-cur':'')},
      h('div',null, h('b',null,name), h('div',{class:'small muted'}, desc)),
      h('span',{class:'offer-price'}, price));
    out.push(h('div',{class:'stack-s'},
      row('Gratis', '0 €', FT.free+' Übungsaufgaben aus allen vier Teilen, mit Lösung und Erklärung auf Deutsch.', !unlocked()),
      row('Basis-Pass', PRICES.basis, '3 Probetests mit persönlichem Briefing, alle '+FT.all+' Übungsaufgaben und das Fehlerheft. KI-Bewertung für Writing und Speaking: in den Probetests inklusive, dazu '+PLANS[0].aiTrain+' für Übungsaufgaben.'),
      row('Plus-Pass', PRICES.plus, '6 Probetests, alles aus dem Basis-Pass, '+PLANS[1].aiTrain+' statt '+PLANS[0].aiTrain+' KI-Bewertungen für Übungsaufgaben und das Schwächen-Training mit neuen KI-Aufgaben.'),
      row('Probetest-Paket', PRICES.addon, '4 Probetests, die du noch nicht hast, mit Briefing und KI-Bewertung. Auch ohne Pass, gilt 30 Tage ab Kauf.'),
      row('Verlängerung', PRICES.extend, 'Jeder Pass um weitere 30 Tage. Vom Basis- zum Plus-Pass zahlst du nur die Differenz.')));
    out.push(h('p',{class:'small muted', style:'margin-top:8px'}, 'Für IELTS Academic gibt es ein eigenes Training mit eigenen Pässen zu denselben Preisen. Du wählst es auf der ', h('button',{class:'link-btn', onclick:()=>window.dispatchEvent(new Event('prepvio:landing'))}, 'Startseite'), '.'));
    return out;
  }

  const VIEWS = {start:viewStart, tests:viewTests, training:viewTraining, progress:viewProgress, more:viewMore};
  /* Same look as the landing page: a full-width dark band on top, then light
     full-width sections; a section with the test structure is dark again. */
  const isEl = (n, c) => n && n.classList && n.classList.contains(c);
  function band(kids, dark){
    return h('section',{class:'band'+(dark?' band-dark':'')},
      dark ? h('div',{class:'aurora', 'aria-hidden':'true'}, h('b'),h('b'),h('b')) : null,
      h('div',{class:'band-in'}, kids));
  }
  renderHome = function(){
    VIEW='home'; renderBar(); APP.replaceChildren();
    const v = VIEWS[TAB]().filter(Boolean);
    let top = [];
    if (isEl(v[0],'dash-hero') || isEl(v[0],'stage-hero')) top.push(v.shift());
    else if (isEl(v[0],'sec-head')){
      const sh = v.shift(); const ey = sh.querySelector('.eyebrow'), sub = sh.querySelector('p');
      top.push(stageBanner({kicker: ey ? ey.textContent : '', title: sh.querySelector('h2').textContent, sub: sub ? sub.textContent : null}));
      if (isEl(v[0],'train-nav')) top.push(v.shift());
    }
    if (TAB!=='start'){ const rb = resumeBar(); if (rb) v.unshift(rb); }
    const groups = []; let cur = [];
    for (const n of v){ if (isEl(n,'sec-head') && n.querySelector('.eyebrow') && cur.length){ groups.push(cur); cur = []; } cur.push(n); }
    if (cur.length) groups.push(cur);
    APP.append(h('div',{class:'view view-'+TAB},
      top.length ? band(top, true) : null,
      groups.map(g=>band(g, g.some(n=>isEl(n,'about-parts'))))));
  };

  /* ---------- inner views: same visual language as the landing page ---------- */
  const SEC_LABEL = {reading:'Reading', listening:'Listening', writing:'Writing', speaking:'Speaking'};
  function stageBanner(opts){
    // opts: sec, kicker, title, sub, meta (array of strings), right (node), big (string)
    return h('section',{class:'stage-hero'+(opts.compact?' compact':'')+(opts.sec?' sec-'+opts.sec:'')},
      h('div',{class:'aurora', 'aria-hidden':'true'}, h('b'),h('b'),h('b')),
      h('div',{class:'stage-hero-main'},
        h('div',{class:'stage-kicker'}, opts.sec ? h('span',{class:'stage-dot'}) : null, opts.kicker),
        h(opts.compact?'h2':'h1',null, opts.title),
        opts.sub ? h('p',{class:'stage-sub'}, opts.sub) : null,
        opts.meta && opts.meta.length ? h('div',{class:'stage-meta'}, opts.meta.map(m=>h('span',null,m))) : null,
        opts.actions || null),
      opts.big!=null ? h('div',{class:'stage-big'}, h('b',null,opts.big), opts.bigSub? h('small',null,opts.bigSub):null) : null,
      opts.right || null);
  }

  const origRenderUnit = renderUnit;
  renderUnit = function(){
    origRenderUnit();
    if (!RUN || (RUN.mode==='exam' && RUN.showIntro)) return;
    const wrap = APP.firstElementChild; if (!wrap) return;
    wrap.classList.add('run-view', 'mode-'+RUN.mode);
    const s = RUN.secs[RUN.si]; const u = curUnit(); const T = TYPES[u.type];
    const head = wrap.firstElementChild;
    const pos = RUN.mode==='train' ? `Aufgabe ${RUN.ui+1} von ${s.units.length}` : `Teil ${RUN.ui+1} von ${s.units.length}`;
    const banner = stageBanner({compact:true, sec:s.key, kicker:(RUN.mode==='exam'?'Probetest · ':'Training · ')+SEC_LABEL[s.key], title:T.name, sub:T.en, meta:[pos]});
    if (head) head.replaceWith(banner);
    const dir = wrap.querySelector(':scope > .directions');
    if (dir){
      dir.classList.add('howto');
      const tips = dir.querySelector('ul');
      const intro = [...dir.childNodes].filter(n=>n!==tips && !(n.tagName==='B'));
      dir.replaceChildren(
        h('div',{class:'howto-ic', 'aria-hidden':'true'}, 'i'),
        h('div',{class:'howto-body'}, h('b',null,'So funktioniert es'), h('p',null, intro.map(n=>n.textContent).join('').trim()), tips ? h('ul',null, [...tips.children].map(li=>h('li',null, li.textContent))) : null));
    }
    if (RUN.mode==='train' && (u.type==='email'||u.type==='disc')){
      const r = curResp(); const slot = h('div',{class:'panel stack-s task-eval'});
      const show = () => { slot.replaceChildren(h('b',null,'Bewertung dieser Aufgabe'), scoringBlock(u.type, u, r, ()=>{}), taskDoneRow()); };
      const go = h('button',{class:'btn primary', onclick:()=>{ if (!wordCount(r.text)) return toast('Schreib zuerst deinen Text.'); saveRun(true); show(); if (!r.ai && r.score==null) autoAI(slot); }}, 'Fertig, jetzt bewerten');
      if (r.ai || r.score!=null) show(); else slot.append(h('div',{class:'row', style:'justify-content:space-between'}, h('span',{class:'small muted'}, 'Bewerte diese Aufgabe sofort und entscheide dann, ob du weitermachst.'), go));
      const col = wrap.querySelector('.split > :last-child'); if (col) col.append(slot); else wrap.append(slot);
    }
    const crit = etsTypeBlock(u.type); if (crit){ crit.classList.add('ets-run'); const after = wrap.querySelector(':scope > .howto') || banner; after.after(crit); }
    const foot = wrap.querySelector(':scope > .foot'); if (foot) foot.classList.add('run-foot');
    if (RUN.mode==='train' && PHRASES[u.type]){
      const kids = [...wrap.children].filter(n=>n!==banner && n!==foot);
      const main = h('div',{class:'stack run-main'}); kids.forEach(n=>main.append(n));
      const grid = h('div',{class:'run-grid'}, main, helperBlock(u.type));
      if (foot) foot.before(grid); else wrap.append(grid);
    }
  };

  const origIntro = renderSectionIntro;
  renderSectionIntro = function(s){
    origIntro(s);
    const card = APP.lastElementChild; if (!card) return;
    const items = [...card.querySelectorAll('li')].map(li=>li.textContent);
    const ps = [...card.querySelectorAll(':scope > p')].map(p=>p.textContent);
    const btn = card.querySelector('.btn.primary');
    if (btn){ btn.classList.add('lg'); btn.textContent = 'Abschnitt starten →'; }
    const types = h('div',{class:'intro-types'}, items.map(t=>{ const [name,n]=t.split(' · '); return h('div',{class:'intro-type'}, h('b',null,n||''), h('span',null,name)); }));
    const hero = stageBanner({sec:s.key, kicker:RUN.title.split(' · ')[0], title:SEC_LABEL[s.key], sub:ps[0]||'', actions:h('div',{class:'stage-actions'}, btn)});
    hero.classList.add('intro');
    const wrap = h('div',{class:'intro-wrap'}, hero, types, ps[1] ? h('div',{class:'callout'}, ps[1]) : null);
    card.replaceWith(wrap);
  };

  const origType = renderType;
  renderType = function(t){
    origType(t);
    const wrap = APP.firstElementChild; if (!wrap) return;
    wrap.classList.add('type-view');
    const T = TYPES[t];
    const kids = [...wrap.children];
    const back = kids[0], titleBlock = kids[1];
    const pills = kids.find(k=>k.classList && k.classList.contains('row') && k.querySelector('.pill'));
    const actions = kids.find(k=>k!==back && k.classList && k.classList.contains('row') && k.querySelector('.btn'));
    const meta = pills ? [...pills.querySelectorAll('.pill')].map(p=>p.textContent) : [];
    if (['email','disc','interview','repeat'].includes(t)){ const sa = subjAvg(t); if (sa) meta.push('Ø '+sa.avg.toFixed(1).replace('.',',')+' / 5 · ≈ Band '+pctBand(sa.avg/5).toFixed(1)+' ('+sa.n+' bewertet)'); }
    if (actions) actions.querySelectorAll('.btn:not(.primary)').forEach(b=>b.classList.add('glass'));
    const banner = stageBanner({sec:T.sec, kicker:SEC_LABEL[T.sec]+' · '+SEC[T.sec].de, title:T.name, sub:T.de, meta, actions:actions||null});
    titleBlock.replaceWith(banner); if (pills) pills.remove();
    if (PHRASES[t]){ const kit = phraseKit(t, true); kit.classList.add('pk-page'); banner.after(kit); }
    wrap.querySelectorAll('table').forEach(tbl=>{ const p=tbl.closest('.panel'); if (p) p.classList.add('item-list'); });
    const tbl = wrap.querySelector('table');
    if (tbl && !unlocked()){
      const items = trainPool(t); const rows = [...tbl.querySelectorAll('tbody tr')];
      rows.forEach((tr,i)=>{ const it = items[i]; if (!it || isFree(t,it.id)) return;
        tr.classList.add('locked');
        const cells = tr.children;
        if (cells[1]) cells[1].replaceChildren(h('span',{class:'pill lock'}, h('span',{svg:IC_LOCK}), 'Pass'));
        if (cells[2]) cells[2].replaceChildren(h('button',{class:'btn small', onclick:()=>paywall('Mehr Aufgaben für '+T.name)}, 'Freischalten'));
      });
      const nFree = freePool(t).length;
      if (nFree < items.length) tbl.closest('.panel').before(h('p',{class:'small muted'}, nFree+' von '+items.length+' Aufgaben sind kostenlos. Die übrigen gibt es bald als Aufgabenpaket.'));
      const doneT = store.get('done', {}); const openFree = freePool(t).filter(x=>!doneT[t+':'+x.id]).length;
      actions && actions.querySelectorAll('.btn').forEach(b=>{
        if (b.textContent==='Alle üben') b.textContent = 'Alle Gratis-Aufgaben üben';
        else if (/^Alle offenen üben/.test(b.textContent)){ if (openFree) b.textContent = 'Alle offenen üben ('+openFree+')'; else b.remove(); }
      });
    }
  };

  const origResults = renderResults;
  renderResults = function(){
    origResults();
    const wrap = APP.firstElementChild; if (!wrap) return;
    wrap.classList.add('results-view');
    const head = wrap.firstElementChild;
    if (RUN && RUN.mode==='train'){
      const panel = wrap.querySelector(':scope > .panel');
      const big = panel && /\d+ \/ \d+/.test(panel.firstElementChild?.textContent||'') ? panel.firstElementChild.textContent : null;
      const sub = panel ? (panel.querySelector('p')?.textContent||'') : '';
      const title = wrap.querySelector('h1')?.textContent || RUN.title;
      const eb = wrap.querySelector(':scope > .eyebrow'); const h1 = wrap.querySelector(':scope > h1');
      const banner = stageBanner({sec:RUN.secs[0].key, kicker:'Training beendet', title, sub, big, bigSub: big ? 'richtig' : null});
      if (eb) eb.replaceWith(banner); else if (head) head.before(banner);
      if (h1) h1.remove(); if (big && panel) panel.remove();
      wrap.classList.remove('narrow'); wrap.style.margin='';
      return;
    }
    const overall = wrap.querySelector('.bandtile.overall .v')?.textContent;
    const overSub = wrap.querySelector('.bandtile.overall .small')?.textContent;
    const banner = stageBanner({kicker:'Auswertung · Schätzung', title:RUN.title, sub:'Geschätztes Band aus deinen Antworten. Der echte Test ist adaptiv, rechne mit ±0,5 Band.', big:(overall && overall!=='–')?overall:null, bigSub:overSub||''});
    if (head) head.replaceWith(banner);
  };

  // The engine rendered its own home before this script loaded; replace it.
  if (VIEW==='home') renderHome(); else renderBar();
})();

