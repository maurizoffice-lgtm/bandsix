// Account page (/konto): profile, passes, progress, devices, purchases, mails, data.
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/sora';
import './theme.css';
import './landing.css';
import './account.css';
import './konto.css';
import { account } from './account';

document.documentElement.dataset.theme = 'light';
const root = document.getElementById('konto')!;

type Exam = 'toefl' | 'ielts';
interface Pass {
  active: boolean; plan: 'basis' | 'plus' | null; expiresAt: number | null; mocks: number; owned: number;
  packUntil: number | null; aiTrain: number; aiLeft: number; errorBook: boolean; weakTraining: boolean;
}
interface Overview {
  user: { email: string; name: string; news: boolean; hasPassword: boolean; google: boolean; createdAt: number; lastLogin: number | null };
  passes: Record<Exam, Pass>;
  purchases: { exam: Exam; product: string; at: number; source: string }[];
  devices: { id: string; current: boolean; device: string; since: number; lastSeen: number }[];
}

const EXAM_NAME: Record<Exam, string> = { toefl: 'TOEFL iBT', ielts: 'IELTS Academic' };
const PRODUCT: Record<string, string> = { basis: 'Basis-Pass', plus: 'Plus-Pass', addon: 'Probetest-Paket', extend: 'Verlängerung' };
const ERR: Record<string, string> = {
  bad_credentials: 'Das aktuelle Passwort stimmt nicht.',
  password_too_short: 'Das neue Passwort braucht mindestens 10 Zeichen.',
  password_too_long: 'Das Passwort ist zu lang.',
  rate_limited: 'Zu viele Versuche. Bitte warte ein paar Minuten.',
  voucher_invalid: 'Diesen Gutscheincode gibt es nicht.',
  voucher_used: 'Diesen Gutschein hast du schon eingelöst.',
  voucher_exhausted: 'Dieser Gutschein ist schon vergeben.',
  all_mocks_owned: 'Du hast schon alle Probetests. Ein weiteres Paket bringt dir nichts Neues.',
};
const errText = (c?: string) => (c && ERR[c]) || 'Das hat nicht geklappt. Bitte versuch es noch einmal.';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: (Node | string | null)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids.filter((k): k is Node | string => k !== null));
  return e;
}
const day = (t?: number | null) => (t ? new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '–');
const daysLeft = (t?: number | null) => (t ? Math.max(0, Math.ceil((t - Date.now()) / 86_400_000)) : 0);

async function api<T = any>(path: string, body?: unknown): Promise<{ status: number; data: T }> {
  const r = await fetch(path, body === undefined
    ? { credentials: 'same-origin' }
    : { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  let data: any = {};
  try { data = await r.json(); } catch { /* empty */ }
  return { status: r.status, data };
}

function toast(text: string) {
  let t = document.getElementById('ktToast');
  if (!t) { t = el('div', { id: 'ktToast', class: 'acc-toast', role: 'status' }); document.body.append(t); }
  t.textContent = text; t.hidden = false;
  clearTimeout((t as any)._h); (t as any)._h = setTimeout(() => { t!.hidden = true; }, 3500);
}

function goApp(exam?: Exam) {
  try {
    sessionStorage.setItem('prepvio.inApp', '1');
    if (exam) localStorage.setItem('prepvio.exam', exam);
  } catch { /* storage blocked */ }
  location.href = '/';
}
document.querySelectorAll('[data-go-app]').forEach((b) => b.addEventListener('click', () => goApp()));

/** A titled card; `id` lets the side menu jump to it. */
function card(id: string, title: string, sub: string, ...body: (Node | null)[]) {
  return el('section', { class: 'kt-card', id }, el('h2', {}, title), sub ? el('p', { class: 'kt-sub' }, sub) : null, ...body);
}
function msgLine() { const m = el('p', { class: 'kt-msg', role: 'alert' }); m.hidden = true; return m; }
function show(m: HTMLElement, text: string, ok = false) { m.textContent = text; m.classList.toggle('ok', ok); m.hidden = false; }
function button(label: string, cls = 'lp-btn lp-btn-dark') { return el('button', { class: cls, type: 'button' }, label) as HTMLButtonElement; }
async function busy(b: HTMLButtonElement, fn: () => Promise<void>) { b.disabled = true; try { await fn(); } finally { b.disabled = false; } }

/* ---------- progress from the synced browser copy ---------- */
function read<T>(exam: Exam, k: string, d: T): T {
  try { const v = localStorage.getItem(exam + '.' + k); return v == null ? d : JSON.parse(v); } catch { return d; }
}
function progressOf(exam: Exam) {
  const done = Object.keys(read<Record<string, unknown>>(exam, 'done', {})).length;
  const hist = read<any[]>(exam, 'history', []);
  const last = hist.length ? hist[hist.length - 1] : null;
  const m = read<unknown>(exam, 'mistakes', {});
  const mistakes = Array.isArray(m) ? m.length : m && typeof m === 'object' ? Object.keys(m).length : 0;
  return { done, mocks: hist.length, last: last && last.overall != null ? Number(last.overall) : null, lastAt: last ? (last.date || last.d) : null, mistakes };
}

/* ---------- sections ---------- */
function hero(o: Overview) {
  const name = (o.user.name || '').trim();
  const out = button('Abmelden', 'lp-btn lp-btn-ghost');
  out.addEventListener('click', () => busy(out, async () => { await account.logout(); location.href = '/'; }));
  const sections: [string, string][] = [['paesse', 'Pässe'], ['fortschritt', 'Fortschritt'], ['profil', 'Profil'], ['sicherheit', 'Passwort und Geräte'], ['kaeufe', 'Käufe'], ['mails', 'E-Mails'], ['daten', 'Deine Daten']];
  return el('section', { class: 'kt-hero' },
    el('div', { class: 'aurora', 'aria-hidden': 'true' }, el('b'), el('b'), el('b')),
    el('div', { class: 'lp-wrap kt-hero-in' },
      el('div', {},
        el('p', { class: 'lp-kicker' }, 'Mein Konto'),
        el('h1', {}, name ? `Hallo ${name}.` : 'Hallo!'),
        el('p', { class: 'kt-lead' }, `${o.user.email} · dabei seit ${day(o.user.createdAt)}`),
        el('div', { class: 'kt-hero-act' }, (() => { const b = button('Weiter trainieren', 'lp-btn lp-btn-primary'); b.addEventListener('click', () => goApp()); return b; })(), out)),
      el('nav', { class: 'kt-jump', 'aria-label': 'Bereiche' }, ...sections.map(([id, label]) => el('a', { href: '#' + id }, label)))));
}

function passCard(exam: Exam, p: Pass | undefined) {
  const box = el('article', { class: 'kt-pass' + (p?.active || p?.mocks ? ' on' : '') });
  box.append(el('div', { class: 'kt-pass-head' }, el('b', {}, EXAM_NAME[exam]),
    el('span', { class: 'kt-pill' + (p?.active ? ' ok' : p?.mocks ? ' ok' : '') }, p?.active && p.plan ? PRODUCT[p.plan] : p?.mocks ? 'Probetest-Paket' : 'Gratis')));
  const facts: [string, string][] = [];
  if (p?.active && p.plan) {
    facts.push(['Gültig bis', `${day(p.expiresAt)} (noch ${daysLeft(p.expiresAt)} Tage)`]);
    facts.push(['Probetests', `${p.mocks} freigeschaltet`]);
    facts.push(['KI-Bewertungen für Übungsaufgaben', `noch ${p.aiLeft} von ${p.aiTrain}`]);
    facts.push(['Inklusive', ['alle Übungsaufgaben', 'Fehlerheft', p.weakTraining ? 'Schwächen-Training' : ''].filter(Boolean).join(', ')]);
    if (p.packUntil && p.packUntil > Date.now()) facts.push(['Probetest-Paket bis', day(p.packUntil)]);
  } else if (p?.mocks) {
    facts.push(['Gültig bis', `${day(p.packUntil)} (noch ${daysLeft(p.packUntil)} Tage)`]);
    facts.push(['Probetests', `${p.mocks} freigeschaltet, mit Briefing und KI-Bewertung`]);
  } else if (p?.plan) {
    facts.push(['Status', `${PRODUCT[p.plan]} abgelaufen am ${day(p.expiresAt)}`]);
    facts.push(['Probetests', `${p.owned} gehören dir und öffnen sich wieder mit einer Verlängerung`]);
  } else {
    facts.push(['Status', 'Gratis-Aufgaben aus allen vier Teilen']);
    facts.push(['Probetests', 'im Pass oder im Probetest-Paket']);
  }
  box.append(el('dl', {}, ...facts.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])));
  const go = button('Öffnen', 'lp-btn lp-btn-ghost kt-small');
  go.addEventListener('click', () => goApp(exam));
  const offers = el('a', { class: 'lp-btn lp-btn-ghost kt-small', href: '/#preise' }, 'Angebote ansehen');
  box.append(el('div', { class: 'kt-row' }, go, offers));
  return box;
}

function passes(o: Overview, reload: () => void) {
  const code = el('input', { type: 'text', placeholder: 'Gutscheincode', 'aria-label': 'Gutscheincode', autocomplete: 'off', autocapitalize: 'characters', maxlength: '40' }) as HTMLInputElement;
  const go = button('Einlösen');
  const msg = msgLine();
  const redeem = () => busy(go, async () => {
    if (!code.value.trim()) return;
    const { status, data } = await api('/api/voucher', { code: code.value.trim() });
    if (status === 200) { toast('Gutschein eingelöst.'); reload(); return; }
    show(msg, errText(data.code));
  });
  go.addEventListener('click', redeem);
  code.addEventListener('keydown', (e) => { if (e.key === 'Enter') void redeem(); });
  return card('paesse', 'Deine Pässe', 'Jeder Pass gilt für einen Test, 30 Tage ab Kauf, ohne Abo.',
    el('div', { class: 'kt-grid2' }, passCard('toefl', o.passes.toefl), passCard('ielts', o.passes.ielts)),
    el('div', { class: 'kt-voucher' }, el('label', {}, el('b', {}, 'Gutschein einlösen'), el('div', { class: 'kt-row' }, code, go)), msg));
}

function progress() {
  const tile = (exam: Exam) => {
    const p = progressOf(exam);
    return el('article', { class: 'kt-prog' },
      el('b', {}, EXAM_NAME[exam]),
      el('div', { class: 'kt-stats' },
        el('div', {}, el('strong', {}, String(p.done)), el('span', {}, 'Aufgaben bearbeitet')),
        el('div', {}, el('strong', {}, String(p.mocks)), el('span', {}, p.mocks === 1 ? 'Probetest' : 'Probetests')),
        el('div', {}, el('strong', {}, p.last != null ? (exam === 'toefl' ? p.last.toFixed(1) : String(p.last)) : '–'), el('span', {}, 'letztes Band (Schätzung)')),
        el('div', {}, el('strong', {}, String(p.mistakes)), el('span', {}, 'im Fehlerheft'))));
  };
  return card('fortschritt', 'Dein Fortschritt', 'Wird mit deinem Konto gespeichert und ist auf deinen Geräten gleich.',
    el('div', { class: 'kt-grid2' }, tile('toefl'), tile('ielts')));
}

function profile(o: Overview) {
  const name = el('input', { type: 'text', value: o.user.name, maxlength: '60', autocomplete: 'given-name', placeholder: 'Wie sollen wir dich nennen?' }) as HTMLInputElement;
  const save = button('Speichern');
  const msg = msgLine();
  save.addEventListener('click', () => busy(save, async () => {
    const { status, data } = await api('/api/account/profile', { name: name.value });
    if (status === 200) show(msg, 'Gespeichert.', true); else show(msg, errText(data.code));
  }));
  const how = [o.user.hasPassword ? 'E-Mail und Passwort' : '', o.user.google ? 'Google' : ''].filter(Boolean).join(' und ');
  return card('profil', 'Profil', '',
    el('label', { class: 'kt-field' }, el('span', {}, 'Name'), el('div', { class: 'kt-row' }, name, save)), msg,
    el('dl', { class: 'kt-dl' },
      el('dt', {}, 'E-Mail'), el('dd', {}, o.user.email),
      el('dt', {}, 'Anmeldung mit'), el('dd', {}, how || '–'),
      el('dt', {}, 'Letzte Anmeldung'), el('dd', {}, day(o.user.lastLogin))),
    el('p', { class: 'kt-note' }, 'Du willst deine E-Mail-Adresse ändern? Schreib uns an ', el('a', { href: 'mailto:kontakt@prepvio.de' }, 'kontakt@prepvio.de'), '.'));
}

function security(o: Overview, reload: () => void) {
  const cur = el('input', { type: 'password', autocomplete: 'current-password', maxlength: '200' }) as HTMLInputElement;
  const next = el('input', { type: 'password', autocomplete: 'new-password', minlength: '10', maxlength: '200' }) as HTMLInputElement;
  const save = button(o.user.hasPassword ? 'Passwort ändern' : 'Passwort festlegen');
  const msg = msgLine();
  save.addEventListener('click', () => busy(save, async () => {
    const { status, data } = await api('/api/account/password', { current: cur.value, password: next.value });
    if (status === 200) { cur.value = ''; next.value = ''; show(msg, 'Neues Passwort gespeichert. Andere Geräte sind abgemeldet.', true); reload(); return; }
    show(msg, errText(data.code));
  }));
  const list = el('ul', { class: 'kt-devices' }, ...o.devices.map((d) => {
    const li = el('li', {}, el('div', {}, el('b', {}, d.device + (d.current ? ' (dieses Gerät)' : '')), el('span', {}, `angemeldet seit ${day(d.since)}, zuletzt aktiv ${day(d.lastSeen)}`)));
    if (!d.current) {
      const b = button('Abmelden', 'lp-btn lp-btn-ghost kt-small');
      b.addEventListener('click', () => busy(b, async () => { await api('/api/account/devices', { id: d.id }); toast('Gerät abgemeldet.'); reload(); }));
      li.append(b);
    }
    return li;
  }));
  return card('sicherheit', 'Passwort und Geräte', 'Du kannst auf höchstens 2 Geräten gleichzeitig angemeldet sein. Meldest du dich auf einem dritten an, wird das älteste abgemeldet.',
    el('div', { class: 'kt-grid2' },
      el('div', { class: 'kt-pw' },
        o.user.hasPassword ? el('label', { class: 'kt-field' }, el('span', {}, 'Aktuelles Passwort'), cur) : el('p', { class: 'kt-note' }, 'Du meldest dich mit Google an. Mit einem Passwort geht es auch ohne Google.'),
        el('label', { class: 'kt-field' }, el('span', {}, 'Neues Passwort (mindestens 10 Zeichen)'), next), save, msg),
      el('div', {}, el('b', { class: 'kt-label' }, 'Angemeldete Geräte'), list)));
}

function purchases(o: Overview) {
  const rows = o.purchases.length
    ? el('table', { class: 'kt-table' },
      el('thead', {}, el('tr', {}, el('th', {}, 'Datum'), el('th', {}, 'Produkt'), el('th', {}, 'Test'), el('th', {}, 'Art'))),
      el('tbody', {}, ...o.purchases.map((p) => el('tr', {}, el('td', {}, day(p.at)), el('td', {}, PRODUCT[p.product] || p.product), el('td', {}, EXAM_NAME[p.exam] || p.exam), el('td', {}, p.source === 'voucher' ? 'Gutschein' : 'Kauf')))))
    : el('p', { class: 'kt-note' }, 'Noch keine Käufe oder Gutscheine.');
  return card('kaeufe', 'Käufe und Gutscheine', 'Rechnungen schickt dir unser Zahlungsanbieter Paddle direkt nach dem Kauf per E-Mail.', rows);
}

function mails(o: Overview) {
  const box = el('input', { type: 'checkbox' }) as HTMLInputElement;
  box.checked = o.user.news;
  const msg = msgLine();
  box.addEventListener('change', async () => {
    const { status } = await api('/api/account/profile', { news: box.checked });
    if (status === 200) show(msg, box.checked ? 'Du bekommst ab jetzt Tipps und Neuigkeiten.' : 'Keine Tipps und Neuigkeiten mehr.', true);
    else { box.checked = !box.checked; show(msg, errText()); }
  });
  return card('mails', 'E-Mails', 'Mails zu deinem Konto (Bestätigung, Passwort, Käufe) bekommst du immer.',
    el('label', { class: 'acc-check kt-check' }, box, el('span', {}, 'Lerntipps und Neuigkeiten zu Prepvio per E-Mail, höchstens zweimal im Monat. Abbestellen geht jederzeit hier.')), msg);
}

function dataCard(o: Overview) {
  const exp = el('a', { class: 'lp-btn lp-btn-dark', href: '/api/account/export', download: 'prepvio-daten.json' }, 'Daten herunterladen');
  const del = button('Konto löschen', 'lp-btn kt-danger');
  const zone = el('div', { class: 'kt-del' });
  del.addEventListener('click', () => {
    del.hidden = true;
    const pw = el('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Passwort zur Bestätigung' }) as HTMLInputElement;
    const go = button('Endgültig löschen', 'lp-btn kt-danger');
    const msg = msgLine();
    go.addEventListener('click', () => busy(go, async () => {
      const { status, data } = await api('/api/account/delete', { password: pw.value });
      if (status !== 200) { show(msg, errText(data.code)); return; }
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('toefl.') || k.startsWith('ielts.') || k === 'prepvio.sync')) localStorage.removeItem(k);
        }
      } catch { /* storage blocked */ }
      location.href = '/?konto=geloescht';
    }));
    zone.append(el('p', {}, 'Das löscht dein Konto mit allem Fortschritt und allen Pässen. Das lässt sich nicht rückgängig machen.'),
      o.user.hasPassword ? pw : el('span'), go, msg);
  });
  zone.append(del);
  return card('daten', 'Deine Daten', 'Alles, was wir zu deinem Konto speichern, als Datei. Sprachaufnahmen speichern wir nie.',
    el('div', { class: 'kt-row' }, exp), zone);
}

/* ---------- page ---------- */
async function render() {
  const { status, data } = await api<Overview>('/api/account/overview');
  if (status !== 200) {
    const b = button('Anmelden', 'lp-btn lp-btn-primary');
    b.addEventListener('click', () => account.open('login'));
    root.replaceChildren(el('div', { class: 'lp-wrap kt-signin' }, el('h1', {}, 'Mein Konto'), el('p', {}, 'Melde dich an, um dein Konto zu sehen.'), b));
    return;
  }
  const reload = () => void render();
  root.replaceChildren(hero(data),
    el('div', { class: 'lp-wrap kt-body' }, passes(data, reload), progress(), profile(data), security(data, reload), purchases(data), mails(data), dataCard(data)));
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

account.onChange(() => { if (account.user()) void render(); });
void account.ready.then(render);
