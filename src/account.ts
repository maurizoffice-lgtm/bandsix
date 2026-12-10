// Accounts and progress sync.
// - Sign up with e-mail + password (confirmation mail), sign in, "forgot password", Google sign-in.
// - While signed in, the trainers' browser storage ("toefl.*", "ielts.*") is mirrored to the account,
//   so progress follows the person to another device. The browser copy stays the working copy.
// Without a configured server (no database yet) everything here stays hidden and the app works as before.

export interface AccountUser {
  id: string;
  email: string;
  verified: boolean;
  hasPassword: boolean;
  google: boolean;
}

export interface Pass {
  active: boolean;
  plan: 'basis' | 'plus' | null;
  expiresAt: number | null;
  mocks: number;
  /** Open mock tests (0-based, fixed order). */
  open?: number[];
  /** End of the latest running mock test pack. */
  packUntil?: number | null;
  aiTrain: number;
  /** AI feedback left in training this pass period. */
  aiLeft?: number;
  errorBook: boolean;
  weakTraining: boolean;
}
type Exam = 'toefl' | 'ielts';

type Mode = 'login' | 'register' | 'forgot' | 'reset' | 'sent' | 'unverified' | 'account';

const SYNC_PREFIXES = ['toefl.', 'ielts.'];
const META_KEY = 'prepvio.sync';
const PUSH_DELAY = 3000;

interface Meta {
  owner: string | null;
  since: number;
  dirty: Record<string, 1>;
}

let user: AccountUser | null = null;
let passes: Partial<Record<Exam, Pass>> = {};
let available = false;
let googleEnabled = false;
let applying = false;
let pushTimer: number | undefined;
const listeners = new Set<() => void>();

const isSynced = (k: string | null): k is string => !!k && SYNC_PREFIXES.some((p) => k.startsWith(p));

function readMeta(): Meta {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) || 'null');
    if (m && typeof m === 'object') return { owner: m.owner ?? null, since: Number(m.since) || 0, dirty: m.dirty || {} };
  } catch { /* ignore */ }
  return { owner: null, since: 0, dirty: {} };
}
function writeMeta(m: Meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch { /* storage full or blocked */ }
}
function syncedKeys(): string[] {
  const out: string[] = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isSynced(k)) out.push(k); } } catch { /* ignore */ }
  return out;
}

async function api<T = any>(path: string, body?: unknown): Promise<{ status: number; data: T }> {
  const r = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  });
  const data = (await r.json().catch(() => ({}))) as T;
  return { status: r.status, data };
}

/* ---------- sync ---------- */

// Every write to a synced key marks it for upload (only while signed in).
function watchStorage() {
  const set = Storage.prototype.setItem;
  const remove = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    set.call(this, k, v);
    if (this === localStorage && !applying && user && isSynced(k)) markDirty(k);
  };
  Storage.prototype.removeItem = function (this: Storage, k: string) {
    remove.call(this, k);
    if (this === localStorage && !applying && user && isSynced(k)) markDirty(k);
  };
}
function markDirty(k: string) {
  const m = readMeta();
  m.dirty[k] = 1;
  writeMeta(m);
  clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => void push(), PUSH_DELAY);
}

async function push(keepalive = false): Promise<boolean> {
  if (!user) return false;
  const m = readMeta();
  const keys = Object.keys(m.dirty);
  if (!keys.length) return true;
  const set: Record<string, string> = {};
  const del: string[] = [];
  for (const k of keys) {
    const v = localStorage.getItem(k);
    if (v === null) del.push(k); else set[k] = v;
  }
  const body = JSON.stringify({ set, del });
  // Clear first; writes that happen during the upload mark the key again.
  m.dirty = {};
  writeMeta(m);
  try {
    const r = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      credentials: 'same-origin',
      keepalive: keepalive && body.length < 60_000,
    });
    if (r.status === 401) { user = null; notify(); }
    if (!r.ok) throw new Error(String(r.status));
    return true;
  } catch {
    const again = readMeta();
    for (const k of keys) again.dirty[k] = 1;
    writeMeta(again);
    return false;
  }
}

/** Fetches changes from the account. Returns true if local data changed. */
async function pull(full = false): Promise<boolean> {
  const m = readMeta();
  const since = full ? 0 : Math.max(0, m.since - 2000);
  const { status, data } = await api<{ now: number; set: Record<string, string>; del: string[] }>(`/api/sync?since=${since}`);
  if (status !== 200) return false;
  let changed = false;
  applying = true;
  try {
    for (const [k, v] of Object.entries(data.set || {})) {
      if (!isSynced(k) || m.dirty[k]) continue;
      if (localStorage.getItem(k) !== v) { localStorage.setItem(k, v); changed = true; }
    }
    for (const k of data.del || []) {
      if (!isSynced(k) || m.dirty[k]) continue;
      if (localStorage.getItem(k) !== null) { localStorage.removeItem(k); changed = true; }
    }
  } finally {
    applying = false;
  }
  const after = readMeta();
  after.since = data.now;
  writeMeta(after);
  return changed;
}

/** First sync after signing in on this browser. */
async function adopt(u: AccountUser): Promise<void> {
  const m = readMeta();
  if (m.owner && m.owner !== u.id) {
    // Progress in this browser belongs to another account: do not mix it in.
    applying = true;
    try { for (const k of syncedKeys()) localStorage.removeItem(k); } finally { applying = false; }
    writeMeta({ owner: u.id, since: 0, dirty: {} });
  } else if (!m.owner) {
    // Progress made before signing in: upload what the account does not have yet.
    const { status, data } = await api<{ now: number; set: Record<string, string>; del: string[] }>('/api/sync?since=0');
    const onServer = status === 200 ? new Set([...Object.keys(data.set || {}), ...(data.del || [])]) : new Set<string>();
    const dirty: Record<string, 1> = {};
    for (const k of syncedKeys()) if (!onServer.has(k)) dirty[k] = 1;
    writeMeta({ owner: u.id, since: 0, dirty });
  }
  await pull(true);
  await push();
}

function inApp() {
  return document.body.classList.contains('in-app');
}

/* ---------- state ---------- */

function notify() {
  listeners.forEach((f) => { try { f(); } catch { /* ignore */ } });
  document.querySelectorAll<HTMLElement>('[data-account]').forEach((b) => {
    if (!available) { b.hidden = true; return; }
    b.hidden = false;
    b.textContent = user ? 'Mein Konto' : 'Anmelden';
  });
}

async function loadPasses() {
  if (!user) { passes = {}; return; }
  const { status, data } = await api<{ toefl: Pass; ielts: Pass }>('/api/entitlements');
  if (status === 200) passes = { toefl: data.toefl, ielts: data.ielts };
}

/** Fetches the mock items the pass opens and leaves them for the content scripts (window.__PREPVIO_MOCKS). */
async function loadMocks(exam: Exam): Promise<void> {
  if (!user || !passes[exam]?.mocks) return;
  const { status, data } = await api<{ items: Record<string, unknown[]> }>(`/api/mocks?exam=${exam}`);
  if (status === 200) (window as any).__PREPVIO_MOCKS = data.items;
}

async function signedIn(u: AccountUser) {
  user = u;
  await adopt(u);
  await loadPasses();
  notify();
  // The trainer reads storage when it starts; restart it so it shows the account's progress.
  if (inApp()) location.reload();
}

async function logout() {
  await push();
  await api('/api/auth/logout', {});
  applying = true;
  try { for (const k of syncedKeys()) localStorage.removeItem(k); } finally { applying = false; }
  writeMeta({ owner: null, since: 0, dirty: {} });
  user = null;
  passes = {};
  notify();
  if (inApp()) location.reload();
}

/* ---------- dialog ---------- */

const ERR: Record<string, string> = {
  bad_email: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  password_too_short: 'Das Passwort braucht mindestens 10 Zeichen.',
  password_too_long: 'Das Passwort ist zu lang.',
  bad_credentials: 'E-Mail oder Passwort stimmt nicht.',
  adult_required: 'Bitte bestätige, dass du mindestens 18 Jahre alt bist.',
  rate_limited: 'Zu viele Versuche. Bitte warte ein paar Minuten.',
  link_invalid: 'Der Link ist abgelaufen oder wurde schon benutzt. Fordere einfach einen neuen an.',
  not_configured: 'Konten sind gerade nicht verfügbar.',
  voucher_invalid: 'Diesen Gutscheincode gibt es nicht.',
  voucher_used: 'Diesen Gutschein hast du schon eingelöst.',
  voucher_exhausted: 'Dieser Gutschein ist schon vergeben.',
  needs_pass: 'Dieser Gutschein gilt nur zusammen mit einem aktiven Pass.',
  all_mocks_owned: 'Du hast schon alle Probetests. Ein weiteres Paket bringt dir nichts Neues.',
};
const errText = (code?: string) => (code && ERR[code]) || 'Das hat nicht geklappt. Bitte versuch es noch einmal.';

let dlg: HTMLElement | null = null;
let resetToken = '';
let lastEmail = '';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: (Node | string)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids);
  return e;
}

let intro = '';

function closeDialog() {
  if (dlg) dlg.hidden = true;
  intro = '';
}

/** Opens the account dialog. `lead` explains why it opened (e.g. "free practice needs an account"). */
function open(mode: Mode = 'login', lead = '') {
  if (!available) return;
  intro = lead;
  if (!dlg) {
    dlg = el('div', { class: 'exam-dialog acc-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Konto' });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDialog(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlg && !dlg.hidden) closeDialog(); });
    document.body.append(dlg);
  }
  dlg.hidden = false;
  render(mode);
}

function field(label: string, input: HTMLInputElement) {
  return el('label', { class: 'acc-field' }, el('span', {}, label), input);
}

function render(mode: Mode) {
  if (!dlg) return;
  const card = el('div', { class: 'exam-dialog-card acc-card' });
  const close = el('button', { class: 'pw-close', 'aria-label': 'Schließen' }, '×');
  close.addEventListener('click', closeDialog);
  const msg = el('p', { class: 'acc-msg', role: 'alert' });
  const showErr = (code?: string) => { msg.textContent = errText(code); msg.hidden = false; };
  msg.hidden = true;
  const link = (text: string, to: Mode) => {
    const b = el('button', { class: 'link-btn', type: 'button' }, text);
    b.addEventListener('click', () => render(to));
    return b;
  };
  const email = el('input', { type: 'email', autocomplete: 'email', required: '', maxlength: '320' }) as HTMLInputElement;
  email.value = lastEmail;
  const pw = (auto: string) => el('input', { type: 'password', autocomplete: auto, required: '', minlength: '10', maxlength: '200' }) as HTMLInputElement;
  const submit = (label: string) => el('button', { class: 'lp-btn lp-btn-primary acc-submit', type: 'submit' }, label);
  const form = el('form', { class: 'acc-form', novalidate: '' });
  const busy = async (fn: () => Promise<void>) => {
    const btn = form.querySelector<HTMLButtonElement>('button[type=submit]');
    if (btn) btn.disabled = true;
    msg.hidden = true;
    try { await fn(); } catch { showErr(); } finally { if (btn) btn.disabled = false; }
  };
  // Prepvio is 18+: a new account (password or Google) needs this box ticked.
  const adultBox = el('input', { type: 'checkbox', required: '' }) as HTMLInputElement;
  const adultField = el('label', { class: 'acc-check' }, adultBox, el('span', {}, 'Ich bin mindestens 18 Jahre alt.'));
  const google = (needsAdult = false) => {
    if (!googleEnabled) return el('span');
    const a = el('a', { class: 'acc-google', href: '/api/auth/google/start' }, el('span', { class: 'acc-g', 'aria-hidden': 'true' }, 'G'), needsAdult ? 'Mit Google registrieren' : 'Mit Google anmelden') as HTMLAnchorElement;
    if (needsAdult) {
      a.addEventListener('click', (e) => {
        if (!adultBox.checked) { e.preventDefault(); showErr('adult_required'); return; }
        a.href = '/api/auth/google/start?adult=1';
      });
    }
    return el('div', {}, a, el('div', { class: 'acc-or' }, el('span', {}, 'oder')));
  };

  let title = '';
  let body: Node[] = [];

  if (mode === 'login') {
    title = 'Anmelden';
    const p = pw('current-password');
    form.append(field('E-Mail', email), field('Passwort', p), msg, submit('Anmelden'));
    form.addEventListener('submit', (e) => { e.preventDefault(); void busy(async () => {
      lastEmail = email.value.trim();
      const { status, data } = await api('/api/auth/login', { email: lastEmail, password: p.value });
      if (status === 200 && data.user) { closeDialog(); await signedIn(data.user); toast('Du bist angemeldet.'); return; }
      if (data.code === 'unverified') { render('unverified'); return; }
      showErr(data.code);
    }); });
    body = [google(), form, el('p', { class: 'acc-links' }, link('Passwort vergessen?', 'forgot'), ' · ', link('Neues Konto anlegen', 'register'))];
  } else if (mode === 'register') {
    title = intro ? 'Kostenloses Konto anlegen' : 'Konto anlegen';
    const p = pw('new-password');
    form.append(field('E-Mail', email), field('Passwort (mindestens 10 Zeichen)', p), adultField, msg, submit('Konto anlegen'));
    form.addEventListener('submit', (e) => { e.preventDefault(); void busy(async () => {
      lastEmail = email.value.trim();
      if (!adultBox.checked) { showErr('adult_required'); return; }
      const { status, data } = await api('/api/auth/register', { email: lastEmail, password: p.value, adult: true });
      if (status === 200) { render('sent'); return; }
      showErr(data.code);
    }); });
    body = [google(true), form,
      el('p', { class: 'small-note' }, 'Prepvio ist ab 18 Jahren. Dein Fortschritt wird mit dem Konto gespeichert und ist auf deinen Geräten verfügbar (höchstens 2 gleichzeitig angemeldet).'),
      el('p', { class: 'acc-links' }, 'Schon ein Konto? ', link('Anmelden', 'login'))];
  } else if (mode === 'forgot') {
    title = 'Passwort vergessen';
    form.append(field('E-Mail', email), msg, submit('Link senden'));
    form.addEventListener('submit', (e) => { e.preventDefault(); void busy(async () => {
      lastEmail = email.value.trim();
      const { status, data } = await api('/api/auth/forgot', { email: lastEmail });
      if (status === 200) { render('sent'); return; }
      showErr(data.code);
    }); });
    body = [el('p', { class: 'acc-lead' }, 'Wir schicken dir einen Link, mit dem du ein neues Passwort festlegst.'), form, el('p', { class: 'acc-links' }, link('Zurück zur Anmeldung', 'login'))];
  } else if (mode === 'reset') {
    title = 'Neues Passwort';
    const p = pw('new-password');
    form.append(field('Neues Passwort (mindestens 10 Zeichen)', p), msg, submit('Speichern und anmelden'));
    form.addEventListener('submit', (e) => { e.preventDefault(); void busy(async () => {
      const { status, data } = await api('/api/auth/reset', { token: resetToken, password: p.value });
      if (status === 200 && data.user) { resetToken = ''; closeDialog(); await signedIn(data.user); toast('Neues Passwort gespeichert. Du bist angemeldet.'); return; }
      showErr(data.code);
    }); });
    body = [el('p', { class: 'acc-lead' }, 'Danach bist du auf allen anderen Geräten abgemeldet.'), form];
  } else if (mode === 'sent') {
    title = 'Schau in dein Postfach';
    body = [el('p', { class: 'acc-lead' }, `Wir haben dir eine Mail an ${lastEmail || 'deine Adresse'} geschickt. Klicke auf den Link darin. Keine Mail da? Schau im Spam-Ordner nach.`),
      el('p', { class: 'acc-links' }, link('Zurück zur Anmeldung', 'login'))];
  } else if (mode === 'account') {
    if (!user) { render('login'); return; }
    location.href = '/konto';
    return;
    title = 'Mein Konto';
    body = [panel()];
  } else {
    title = 'Bitte bestätige deine E-Mail';
    body = [el('p', { class: 'acc-lead' }, 'Wir haben dir den Bestätigungslink noch einmal geschickt. Nach dem Klick darauf bist du angemeldet.'),
      el('p', { class: 'acc-links' }, link('Zurück zur Anmeldung', 'login'))];
  }

  const lead = intro && (mode === 'register' || mode === 'login') ? el('p', { class: 'acc-lead' }, intro) : null;
  card.append(close, el('p', { class: 'lp-kicker' }, 'Prepvio-Konto'), el('h2', {}, title), ...(lead ? [lead] : []), ...body);
  dlg.replaceChildren(card);
  card.querySelector<HTMLInputElement>('input')?.focus();
}

/* ---------- settings panel (used by both trainers) ---------- */

function panel(): HTMLElement {
  const box = el('div', { class: 'panel acc-panel' });
  let drawn = false;
  const draw = () => {
    if (drawn && !box.isConnected) { listeners.delete(draw); return; }
    drawn = true;
    box.replaceChildren();
    if (!available) { box.hidden = true; return; }
    box.hidden = false;
    if (!user) {
      const b = el('button', { class: 'btn primary', type: 'button' }, 'Anmelden oder Konto anlegen');
      b.addEventListener('click', () => open('login'));
      box.append(el('div', {}, el('b', {}, 'Konto'), el('p', { class: 'small muted' }, 'Mit einem Konto ist dein Fortschritt gesichert und auf deinen Geräten verfügbar.')), b);
      return;
    }
    const manage = el('a', { class: 'btn primary', href: '/konto' }, 'Konto verwalten');
    const out = el('button', { class: 'btn', type: 'button' }, 'Abmelden');
    out.addEventListener('click', () => void logout());
    const delBtn = el('button', { class: 'btn ghost danger', type: 'button' }, 'Konto löschen');
    delBtn.addEventListener('click', () => confirmDelete(box));
    box.append(
      el('div', {}, el('b', {}, 'Konto'), el('p', { class: 'small muted' }, `Angemeldet als ${user.email}${user.google ? ' (Google)' : ''}. Dein Fortschritt wird automatisch gesichert.`)),
      el('div', { class: 'row' }, manage, out, delBtn),
    );
  };
  listeners.add(draw);
  draw();
  return box;
}

function confirmDelete(box: HTMLElement) {
  if (!user) return;
  const pw = el('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Passwort zur Bestätigung', class: 'date-in' }) as HTMLInputElement;
  const go = el('button', { class: 'btn danger', type: 'button' }, 'Endgültig löschen');
  const msg = el('p', { class: 'small acc-msg' });
  msg.hidden = true;
  go.addEventListener('click', async () => {
    const { status, data } = await api('/api/account/delete', { password: pw.value });
    if (status !== 200) { msg.textContent = errText(data.code); msg.hidden = false; return; }
    applying = true;
    try { for (const k of syncedKeys()) localStorage.removeItem(k); } finally { applying = false; }
    writeMeta({ owner: null, since: 0, dirty: {} });
    user = null;
    notify();
    toast('Dein Konto und alle Daten darin sind gelöscht.');
    if (inApp()) setTimeout(() => location.reload(), 800);
  });
  box.append(el('div', { class: 'stack-s acc-del' },
    el('p', { class: 'small' }, 'Löscht dein Konto mit allem Fortschritt. Das lässt sich nicht rückgängig machen.'),
    user.hasPassword ? pw : el('span'), go, msg));
}

/* ---------- pass panel (settings of each trainer) ---------- */

const PLAN_NAME = { basis: 'Basis-Pass', plus: 'Plus-Pass' } as const;

function passPanel(exam: Exam): HTMLElement {
  const box = el('div', { class: 'panel acc-panel' });
  let drawn = false;
  const draw = () => {
    if (drawn && !box.isConnected) { listeners.delete(draw); return; }
    drawn = true;
    box.replaceChildren();
    const p = passes[exam];
    const info = el('div', { class: 'acc-pass' });
    if (!user) {
      const b = el('button', { class: 'btn', type: 'button' }, 'Anmelden');
      b.addEventListener('click', () => open('login'));
      info.append(el('b', {}, 'Kein Pass'), el('p', { class: 'small muted' }, 'Pässe und Gutscheine gehören zu deinem Konto. Melde dich dafür an.'));
      box.append(info, b);
      return;
    }
    const day = (t?: number | null) => new Date(t || 0).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const pack = p && p.packUntil && p.packUntil > Date.now()
      ? el('p', { class: 'small muted' }, `Probetest-Paket bis ${day(p.packUntil)}.`) : null;
    if (p && p.active && p.plan) {
      info.append(el('b', {}, `${PLAN_NAME[p.plan]} bis ${day(p.expiresAt)}`),
        el('p', { class: 'small muted' }, `${p.mocks} ${p.mocks === 1 ? 'Probetest' : 'Probetests'} freigeschaltet, alle Übungsaufgaben, Fehlerheft${p.weakTraining ? ', Schwächen-Training' : ''}.`),
        el('p', { class: 'small muted' }, `KI-Bewertungen im Training: noch ${p.aiLeft ?? p.aiTrain} von ${p.aiTrain}. In den Probetests sind sie immer inklusive.`));
      if (pack) info.append(pack);
    } else if (p && p.mocks > 0) {
      info.append(el('b', {}, `Probetest-Paket bis ${day(p.packUntil)}`),
        el('p', { class: 'small muted' }, `${p.mocks} ${p.mocks === 1 ? 'Probetest' : 'Probetests'} freigeschaltet, mit Briefing und KI-Bewertung.`));
    } else if (p && p.plan) {
      info.append(el('b', {}, 'Dein Pass ist abgelaufen'), el('p', { class: 'small muted' }, 'Mit einer Verlängerung geht es mit allen Probetests weiter, die du schon hattest.'));
    } else {
      info.append(el('b', {}, 'Noch kein Pass'), el('p', { class: 'small muted' }, 'Die Gratis-Aufgaben kannst du ohne Pass üben. Probetests gibt es im Pass oder im Probetest-Paket.'));
    }
    const code = el('input', { type: 'text', class: 'date-in', placeholder: 'Gutscheincode', 'aria-label': 'Gutscheincode', autocomplete: 'off', autocapitalize: 'characters', maxlength: '40' }) as HTMLInputElement;
    const go = el('button', { class: 'btn primary', type: 'button' }, 'Einlösen') as HTMLButtonElement;
    const msg = el('p', { class: 'small acc-msg' });
    msg.hidden = true;
    const redeem = async () => {
      if (!code.value.trim()) return;
      go.disabled = true; msg.hidden = true;
      try {
        const { status, data } = await api('/api/voucher', { code: code.value.trim() });
        if (status === 200) {
          toast('Gutschein eingelöst.');
          await loadPasses();
          if (inApp()) setTimeout(() => location.reload(), 700); else notify();
          return;
        }
        msg.textContent = errText(data.code); msg.hidden = false;
      } catch { msg.textContent = errText(); msg.hidden = false; } finally { go.disabled = false; }
    };
    go.addEventListener('click', () => void redeem());
    code.addEventListener('keydown', (e) => { if (e.key === 'Enter') void redeem(); });
    box.append(info, el('div', { class: 'row' }, code, go), msg);
  };
  listeners.add(draw);
  draw();
  return box;
}

/* ---------- toast ---------- */

function toast(text: string) {
  let t = document.getElementById('accToast');
  if (!t) { t = el('div', { id: 'accToast', class: 'acc-toast', role: 'status' }); document.body.append(t); }
  t.textContent = text;
  t.hidden = false;
  clearTimeout((t as any)._h);
  (t as any)._h = setTimeout(() => { t!.hidden = true; }, 4500);
}

/* ---------- start ---------- */

const NOTICES: Record<string, string> = {
  bestaetigt: 'E-Mail bestätigt. Willkommen bei Prepvio!',
  angemeldet: 'Du bist angemeldet.',
  'link-ungueltig': 'Der Link ist abgelaufen oder wurde schon benutzt.',
  'google-fehler': 'Die Anmeldung mit Google hat nicht geklappt. Bitte versuch es noch einmal.',
  'google-aus': 'Die Anmeldung mit Google ist noch nicht eingerichtet.',
  geloescht: 'Dein Konto und alle Daten darin sind gelöscht.',
  alter: 'Neu bei Prepvio? Leg dein Konto unter „Neues Konto anlegen“ an und bestätige dort, dass du mindestens 18 bist.',
};

async function init(): Promise<void> {
  watchStorage();
  const url = new URL(location.href);
  const notice = url.searchParams.get('konto');
  resetToken = url.searchParams.get('reset') || '';
  if (notice || resetToken) {
    url.searchParams.delete('konto');
    url.searchParams.delete('reset');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
  try {
    const { status, data } = await api<{ user: AccountUser | null; google: boolean }>('/api/auth/me');
    available = status === 200;
    googleEnabled = !!data.google;
    if (available && data.user) {
      user = data.user;
      const m = readMeta();
      if (m.owner !== user.id) await adopt(user);
      else { await pull(); await push(); }
      await loadPasses();
    }
  } catch { available = false; }
  notify();
  if (notice && NOTICES[notice]) toast(NOTICES[notice]);
  if (resetToken && available) open('reset');

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void push(true); });
  window.addEventListener('pagehide', () => void push(true));
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('[data-account]');
    if (!b) return;
    e.preventDefault();
    if (user) location.href = '/konto';
    else open('login');
  });
}

export const ready: Promise<void> = init();

export const account = {
  ready,
  user: () => user,
  available: () => available,
  open,
  logout,
  panel,
  passPanel,
  pass: (exam: Exam): Pass | null => passes[exam] || null,
  loadMocks,
  onChange(fn: () => void) { listeners.add(fn); return () => listeners.delete(fn); },
};

declare global {
  interface Window { prepvioAccount: typeof account }
}
window.prepvioAccount = account;
