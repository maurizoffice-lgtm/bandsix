import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/sora';
import '@fontsource-variable/jetbrains-mono';
import './prototype-layer.css';
import './theme.css';
import './landing.css';
import { createRuntime } from './runtime';
import './account.css';
import { account } from './account';
import { LEGACY_FILES } from './generated/legacy-files';
import { IELTS_FILES } from './generated/ielts-files';

declare global {
  interface Window {
    APP_NAME: string;
    claude?: { use: (name: string) => Promise<unknown> };
  }
}

/** The product was called "bandsix" before. Copy progress, unlock and settings saved under the old key prefix
 *  to the new one once, so testers do not lose anything. Runs before any app script reads storage. */
function migrateOldKeys() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const old: string[] = [];
      for (let i = 0; i < store.length; i++) { const k = store.key(i); if (k && k.startsWith('bandsix.')) old.push(k); }
      for (const k of old) {
        const nk = 'prepvio.' + k.slice('bandsix.'.length);
        if (store.getItem(nk) === null) store.setItem(nk, store.getItem(k) as string);
      }
    } catch { /* storage blocked */ }
  }
}
migrateOldKeys();

window.APP_NAME = 'prepvio';
const BASE = import.meta.env.BASE_URL;

const IN_APP_KEY = 'prepvio.inApp';
const EXAM_KEY = 'prepvio.exam';
type Exam = 'toefl' | 'ielts';
function storedExam(): Exam | null {
  try { const v = localStorage.getItem(EXAM_KEY); return v === 'toefl' || v === 'ielts' ? v : null; } catch { return null; }
}
const landing = document.getElementById('landing')!;
const appRoot = document.getElementById('appRoot')!;

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`failed to load ${src}`));
    document.body.append(s);
  });
}

/** One look everywhere, like the landing page: light sections with dark bands. No theme switch. */
export function applyTheme() {
  document.documentElement.dataset.theme = 'light';
}
window.addEventListener('prepvio:theme', applyTheme);

/** Practising needs a (free) account. The test picked before signing up is kept here, so the app
 *  opens right after registration, e-mail confirmation or Google sign-in. */
const PENDING_KEY = 'prepvio.pendingExam';
const ACCOUNT_LEAD = 'Mit deinem kostenlosen Konto übst du sofort los. Dein Fortschritt ist darin gespeichert, auf Laptop und Handy.';
function setPending(e: Exam | null) {
  try { if (e) localStorage.setItem(PENDING_KEY, e); else localStorage.removeItem(PENDING_KEY); } catch { /* storage blocked */ }
}
function pending(): Exam | null {
  try { const v = localStorage.getItem(PENDING_KEY); return v === 'toefl' || v === 'ielts' ? v : null; } catch { return null; }
}
const accountReady = () => Promise.race([account.ready, new Promise((r) => setTimeout(r, 4000))]);
/** Without a working account server (local preview, outage) practice stays open. */
const needsAccount = () => account.available() && !account.user();

async function enter(exam: Exam) {
  await accountReady();
  if (needsAccount()) {
    setPending(exam);
    account.open('register', ACCOUNT_LEAD);
    return;
  }
  setPending(null);
  void startApp(exam);
}
account.onChange(() => {
  const p = pending();
  if (p && account.user()) { setPending(null); void startApp(p); }
});

let started: Exam | null = null;
async function startApp(exam?: Exam) {
  if (!started) {
    await accountReady();
    if (needsAccount()) {
      // e.g. a reload after signing out: back to the landing page
      try { sessionStorage.removeItem(IN_APP_KEY); } catch { /* ignore */ }
      showLanding();
      return;
    }
  }
  const want: Exam = exam || storedExam() || 'toefl';
  try { localStorage.setItem(EXAM_KEY, want); } catch { /* storage blocked */ }
  // The two trainers share the page; switching after one has loaded needs a fresh page.
  if (started && started !== want) {
    try { sessionStorage.setItem(IN_APP_KEY, '1'); } catch { /* ignore */ }
    location.reload();
    return;
  }
  landing.hidden = true;
  appRoot.hidden = false;
  applyTheme();
  document.body.classList.add('in-app');
  // Remember "in training" for this tab only, so a reload stays in training
  // while every new visit (link, bookmark, new tab) starts on the landing page.
  try { sessionStorage.setItem(IN_APP_KEY, '1'); } catch { /* storage blocked */ }
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  document.body.dataset.exam = want;
  if (started) return;
  started = want;
  window.claude = createRuntime();
  // Mock test items are not part of the site; the server sends the ones this person's pass opens.
  await Promise.race([account.loadMocks(want).catch(() => undefined), new Promise((r) => setTimeout(r, 8000))]);
  // Cache-bust with the build id so a new deploy is picked up immediately.
  const v = `?v=${__BUILD_ID__}`;
  const urls = want === 'ielts'
    ? [...IELTS_FILES.map((f) => `${BASE}ielts/${f}`), `${BASE}ielts/ielts-app.js`]
    : [...LEGACY_FILES.map((f) => `${BASE}legacy/${f}`), `${BASE}ext/app-ext.js`, `${BASE}ext/people.js`];
  await Promise.all(urls.map((u) => loadScript(u + v)));
  window.scrollTo(0, 0);
}

function showLanding() {
  appRoot.hidden = true;
  document.documentElement.removeAttribute('data-theme');
  landing.hidden = false;
  document.body.classList.remove('in-app');
}

const dialog = document.getElementById('examDialog');
function closeDialog() { if (dialog) dialog.hidden = true; }
function openDialog() {
  if (!dialog) { void startApp(); return; }
  dialog.hidden = false;
  dialog.querySelector<HTMLElement>('[data-pick]')?.focus();
}
dialog?.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const pick = t.closest<HTMLElement>('[data-pick]');
  if (pick) { closeDialog(); void enter(pick.dataset.pick as Exam); return; }
  if (t === dialog || t.closest('[data-close]')) closeDialog();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDialog(); });
document.querySelectorAll<HTMLElement>('[data-enter]').forEach((b) => b.addEventListener('click', () => {
  const ex = b.dataset.exam as Exam | undefined;
  if (ex) void enter(ex); else openDialog();
}));
document.querySelectorAll<HTMLAnchorElement>('.logo').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    if (started) return; // inside the app the logo is handled by the app bar
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }),
);
window.addEventListener('prepvio:landing', () => {
  try { sessionStorage.removeItem(IN_APP_KEY); } catch { /* ignore */ }
  history.replaceState(null, '', location.pathname);
  showLanding();
  window.scrollTo(0, 0);
});

/**
 * Browsers (Safari in particular) may keep serving an old index.html for a while after a deploy.
 * Compare with the live build id and, if it differs, load the page under a fresh URL once.
 */
async function ensureLatest() {
  if (import.meta.env.DEV) return;
  try {
    const r = await fetch(`${BASE}version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return;
    const { id } = (await r.json()) as { id?: string };
    if (!id || id === __BUILD_ID__) return;
    const guard = `prepvio.reloaded.${id}`;
    if (sessionStorage.getItem(guard)) return;
    sessionStorage.setItem(guard, '1');
    location.replace(`${location.pathname}?v=${id}`);
  } catch { /* offline or storage blocked: keep the current version */ }
}
void ensureLatest();

// Every visit opens the landing page first. Only a reload in a tab that is
// already training goes straight back in (old #dashboard links are ignored).
let inApp = false;
try { inApp = sessionStorage.getItem(IN_APP_KEY) === '1'; } catch { /* ignore */ }
if (inApp) void startApp();
else {
  showLanding();
  // back from the confirmation link or Google with a test picked before: straight into training
  void accountReady().then(() => { const p = pending(); if (p && account.user()) { setPending(null); void startApp(p); } });
}
