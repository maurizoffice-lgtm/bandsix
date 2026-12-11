// Back office (/admin): who signed up, what they bought or redeemed, what they practised, which mails went out.
// Only accounts listed in the Cloudflare variable ADMIN_EMAILS get data (checked on the server).
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/sora';
import './theme.css';
import './landing.css';
import './konto.css';
import './account.css';
import './admin.css';
import { account } from './account';

document.documentElement.dataset.theme = 'light';
const root = document.getElementById('admin')!;

interface Practice { tasks: number; mocks: number; lastBand: number | null }
interface UserRow {
  id: string; email: string; name: string | null; verified: boolean; google: boolean; createdAt: number; lastLogin: number | null; lastSeen: number | null;
  news: boolean; aiCalls: number; mails: number;
  purchases: { exam: string; product: string; at: number; source: string; code: string | null }[];
  practice: Record<string, Practice>;
}
interface Data {
  totals: Record<string, number>;
  users: UserRow[];
  codes: Record<string, { uses: number; exam: string; product: string }>;
  mails: { email: string; kind: string; subject: string; ok: boolean; at: number }[];
}

const PRODUCT: Record<string, string> = { basis: 'Basis', plus: 'Plus', addon: 'Paket', extend: 'Verlängerung' };
const day = (t: number | null | undefined) => (t ? new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '–');
const time = (t: number) => new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: (Node | string | null)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const k of kids) if (k != null) e.append(k);
  return e;
}
const td = (...k: (Node | string | null)[]) => el('td', {}, ...k);

function buys(u: UserRow) {
  if (!u.purchases.length) return '–';
  return u.purchases.map((p) => `${p.exam.toUpperCase()} ${PRODUCT[p.product] || p.product}${p.source === 'voucher' ? ` (Code ${p.code || '?'})` : ''}`).join(', ');
}
function prac(p?: Practice) {
  if (!p) return '–';
  return `${p.tasks} Aufg. · ${p.mocks} Tests${p.lastBand != null ? ' · Band ' + p.lastBand : ''}`;
}

function csv(users: UserRow[]) {
  const head = ['E-Mail', 'Name', 'Bestätigt', 'Google', 'Angemeldet', 'Letzter Login', 'Zuletzt aktiv', 'Newsletter', 'Käufe/Gutscheine', 'TOEFL Aufgaben', 'TOEFL Tests', 'IELTS Aufgaben', 'IELTS Tests', 'KI-Bewertungen', 'Mails'];
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = users.map((u) => [u.email, u.name, u.verified ? 'ja' : 'nein', u.google ? 'ja' : 'nein', day(u.createdAt), day(u.lastLogin), day(u.lastSeen), u.news ? 'ja' : 'nein', buys(u),
    u.practice.toefl?.tasks ?? 0, u.practice.toefl?.mocks ?? 0, u.practice.ielts?.tasks ?? 0, u.practice.ielts?.mocks ?? 0, u.aiCalls, u.mails].map(q).join(';'));
  const blob = new Blob(['﻿' + [head.map(q).join(';'), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = el('a', { href: URL.createObjectURL(blob), download: `prepvio-kunden-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click();
}

function render(d: Data) {
  const t = d.totals;
  const tiles: [string, string | number][] = [
    ['Konten', t.users], ['Bestätigt', t.verified], ['Neu (7 Tage)', t.newThisWeek], ['Aktiv (7 Tage)', t.activeThisWeek],
    ['Käufe', t.purchases], ['Gutscheine eingelöst', t.vouchers], ['Newsletter-Zustimmung', t.newsOptIn],
    ['KI-Bewertungen (30 Tage)', t.aiCalls30d],
  ];
  const cost = ((t.aiInTokens30d || 0) * 2 + (t.aiOutTokens30d || 0) * 10) / 1e6;

  const search = el('input', { class: 'ad-search', type: 'search', placeholder: 'Suche nach E-Mail, Name oder Code …' }) as HTMLInputElement;
  const exportBtn = el('button', { class: 'lp-btn lp-btn-ghost-dark', type: 'button' }, 'Als CSV herunterladen');
  const tbody = el('tbody');
  const drawUsers = () => {
    const q = search.value.trim().toLowerCase();
    const list = d.users.filter((u) => !q || [u.email, u.name || '', buys(u)].join(' ').toLowerCase().includes(q));
    tbody.replaceChildren(...list.map((u) => el('tr', {},
      td(el('b', {}, u.email), u.name ? el('div', { class: 'ad-sub' }, u.name) : null, !u.verified ? el('span', { class: 'ad-pill warn' }, 'nicht bestätigt') : null),
      td(day(u.createdAt)), td(day(u.lastSeen || u.lastLogin)), td(buys(u)), td(prac(u.practice.toefl)), td(prac(u.practice.ielts)),
      td(String(u.aiCalls)), td(String(u.mails)), td(u.news ? 'ja' : '–'))));
    if (!list.length) tbody.append(el('tr', {}, el('td', { colspan: '9', class: 'ad-empty' }, 'Keine Treffer.')));
  };
  search.addEventListener('input', drawUsers);
  exportBtn.addEventListener('click', () => csv(d.users));
  drawUsers();

  const codes = Object.entries(d.codes).sort((a, b) => b[1].uses - a[1].uses);
  root.replaceChildren(
    el('section', { class: 'kt-hero ad-hero' }, el('div', { class: 'lp-wrap' },
      el('p', { class: 'lp-kicker' }, 'Backoffice'), el('h1', {}, 'Deine Kunden auf einen Blick'),
      el('div', { class: 'ad-tiles' }, ...tiles.map(([k, v]) => el('div', { class: 'ad-tile' }, el('strong', {}, String(v ?? 0)), el('span', {}, k)))),
      el('p', { class: 'kt-lead' }, `KI-Kosten der letzten 30 Tage, geschätzt nach Tokens: ${cost.toLocaleString('de-DE', { style: 'currency', currency: 'USD' })}. Zahlungen über den Shop erscheinen hier, sobald er angebunden ist.`))),
    el('div', { class: 'lp-wrap ad-body' },
      el('section', { class: 'kt-card' }, el('div', { class: 'ad-head' }, el('h2', {}, 'Kunden'), el('div', { class: 'ad-tools' }, search, exportBtn)),
        el('div', { class: 'ad-scroll' }, el('table', { class: 'ad-table' },
          el('thead', {}, el('tr', {}, ...['Konto', 'Angemeldet', 'Zuletzt aktiv', 'Käufe und Gutscheine', 'TOEFL geübt', 'IELTS geübt', 'KI', 'Mails', 'News'].map((h) => el('th', {}, h)))), tbody))),
      el('section', { class: 'kt-card' }, el('h2', {}, 'Gutschein- und Empfehlungscodes'),
        codes.length ? el('div', { class: 'ad-scroll' }, el('table', { class: 'ad-table' }, el('thead', {}, el('tr', {}, el('th', {}, 'Code'), el('th', {}, 'Gilt für'), el('th', {}, 'Eingelöst'))),
          el('tbody', {}, ...codes.map(([c, v]) => el('tr', {}, td(el('b', {}, c)), td(`${v.exam.toUpperCase()} ${PRODUCT[v.product] || v.product}`), td(String(v.uses)))))))
          : el('p', { class: 'kt-muted' }, 'Noch kein Code eingelöst.')),
      el('section', { class: 'kt-card' }, el('h2', {}, 'Verschickte E-Mails'), el('p', { class: 'kt-muted' }, 'Die letzten 300 Mails, die Prepvio verschickt hat.'),
        d.mails.length ? el('div', { class: 'ad-scroll' }, el('table', { class: 'ad-table' }, el('thead', {}, el('tr', {}, el('th', {}, 'Zeit'), el('th', {}, 'An'), el('th', {}, 'Art'), el('th', {}, 'Betreff'), el('th', {}, 'Status'))),
          el('tbody', {}, ...d.mails.map((m) => el('tr', {}, td(time(m.at)), td(m.email), td(m.kind), td(m.subject), td(m.ok ? 'verschickt' : el('span', { class: 'ad-pill warn' }, 'fehlgeschlagen')))))))
          : el('p', { class: 'kt-muted' }, 'Noch keine Mails.'))));
}

function message(title: string, text: string, action?: { label: string; run: () => void }) {
  const btn = action
    ? Object.assign(el('button', { class: 'lp-btn lp-btn-primary', type: 'button' }, action.label), { onclick: action.run })
    : el('a', { class: 'lp-btn lp-btn-primary', href: '/' }, 'Zur Startseite');
  root.replaceChildren(el('div', { class: 'lp-wrap kt-signin' }, el('h1', {}, title), el('p', { class: 'kt-muted' }, text), btn));
}

function unlockForm(note = '') {
  const input = el('input', { type: 'password', class: 'ad-search', autocomplete: 'current-password', placeholder: 'Backoffice-Passwort', 'aria-label': 'Backoffice-Passwort' }) as HTMLInputElement;
  const err = el('p', { class: 'kt-muted', role: 'alert' }, note);
  const btn = el('button', { class: 'lp-btn lp-btn-primary', type: 'submit' }, 'Entsperren');
  const form = el('form', { class: 'ad-unlock' }, input, btn) as HTMLFormElement;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.setAttribute('disabled', '');
    const r = await fetch('/api/admin/unlock', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: input.value }) }).catch(() => null);
    input.value = '';
    btn.removeAttribute('disabled');
    if (r?.ok) return load();
    err.textContent = r?.status === 429 ? 'Zu viele Versuche. Bitte warte 15 Minuten.' : 'Das Passwort stimmt nicht.';
  });
  root.replaceChildren(el('div', { class: 'lp-wrap kt-signin' }, el('h1', {}, 'Backoffice entsperren'),
    el('p', { class: 'kt-muted' }, 'Zweiter Schritt: Gib das eigene Backoffice-Passwort ein. Die Freigabe gilt 8 Stunden und nur in dieser Anmeldung.'), form, err));
  input.focus();
}

async function lock() {
  await fetch('/api/admin/unlock', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ lock: true }) }).catch(() => null);
  unlockForm('Backoffice gesperrt.');
}

async function load() {
  const r = await fetch('/api/admin/overview', { credentials: 'same-origin' }).catch(() => null);
  if (!r) return message('Keine Verbindung', 'Bitte lade die Seite neu.');
  if (r.status === 401) return message('Bitte zuerst anmelden', 'Melde dich mit deinem Prepvio-Konto an. Danach geht es hier direkt weiter.', { label: 'Anmelden', run: () => account.open('login') });
  if (r.status === 403) {
    const code = (await r.json().catch(() => ({})))?.code;
    if (code === 'admin_locked') return unlockForm();
    const me = await fetch('/api/auth/me', { credentials: 'same-origin' }).then((x) => x.json()).catch(() => null);
    const email = me?.user?.email || 'unbekannt';
    const why: Record<string, string> = {
      admin_no_emails: 'In Cloudflare ist noch keine Admin-E-Mail eingetragen. Lege die Variable ADMIN_EMAILS an (Production) und starte das Deployment neu.',
      admin_unverified: `Du bist als ${email} angemeldet, aber die E-Mail ist noch nicht bestätigt. Klick auf den Link in der Bestätigungsmail.`,
      admin_no_key: 'Das Backoffice-Passwort fehlt in Cloudflare oder ist kürzer als 16 Zeichen. Lege das Secret ADMIN_KEY an (Production) und starte das Deployment neu.',
    };
    const other = { label: 'Abmelden und anders anmelden', run: () => void account.logout().then(() => account.open('login')) };
    return message('Kein Zugriff', why[code] || `Du bist als ${email} angemeldet. Diese Adresse steht nicht in ADMIN_EMAILS. Trag genau diese Adresse in Cloudflare ein oder melde dich mit der eingetragenen an.`, other);
  }
  const d = await r.json().catch(() => null);
  if (!d || !d.ok) return message('Fehler', 'Die Daten konnten nicht geladen werden.');
  render(d as Data);
  const head = root.querySelector('.lp-wrap');
  head?.prepend(Object.assign(el('button', { class: 'lp-btn ad-lock', type: 'button' }, 'Backoffice sperren'), { onclick: lock }));
}

account.onChange(() => void load());
load();
