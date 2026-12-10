// Replaces the claude.ai runtime the prototype was written for.
// tts:       not provided -> the engine uses the browser's speechSynthesis voices
// dictation: browser speech recognition (Web Speech API) where available
// sample:    AI calls via /api/ai (the server builds the prompts and checks login, pass and limits)
// db:        not provided yet -> progress lives in localStorage

import { account } from './account';

const aiAvailable = () => account.available();

type Cb<T> = ((e: T) => void) | null;
type StateEvt = { state: 'listening' | 'idle'; reason?: string };

interface SpeechRecognitionLike {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null;
  onstart: (() => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}

function speechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

/** Rough word set for comparing an alternative with the expected sentence. */
function bag(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
}
/**
 * When the app knows what the speaker is expected to say (Listen and Repeat), it sets
 * window.prepvioDictHint. Among the recogniser's alternatives we keep the one closest to that
 * sentence, so an acoustically equal but differently written guess does not count against the
 * speaker. Without a hint the recogniser's own best guess is used.
 */
function pickAlternative(r: any): string {
  const first = String(r?.[0]?.transcript || '').trim();
  const hint = (window as any).prepvioDictHint as string | undefined;
  if (!hint || !r || r.length < 2) return first;
  const ref = new Set(bag(hint));
  let best = first, bestScore = -Infinity;
  for (let k = 0; k < r.length; k++) {
    const t = String(r[k]?.transcript || '').trim();
    if (!t) continue;
    const w = bag(t);
    const score = w.filter((x) => ref.has(x)).length - 0.25 * w.filter((x) => !ref.has(x)).length - k * 0.01;
    if (score > bestScore) { bestScore = score; best = t; }
  }
  return best;
}

class BrowserDictation {
  private rec: SpeechRecognitionLike | null = null;
  private running = false;
  private wanted = false;
  private partialCb: Cb<{ text: string }> = null;
  private finalCb: Cb<{ text: string }> = null;
  private stateCb: Cb<StateEvt> = null;

  onPartial(cb: Cb<{ text: string }>) { this.partialCb = cb; }
  onFinal(cb: Cb<{ text: string }>) { this.finalCb = cb; }
  onState(cb: Cb<StateEvt>) { this.stateCb = cb; }
  active() { return this.wanted; }

  start(_opts?: { language?: string }): Promise<void> {
    const Ctor = speechRecognitionCtor();
    if (!Ctor) return Promise.reject({ code: 'unsupported' });
    this.abortQuietly();
    this.wanted = true;
    return new Promise((resolve, reject) => {
      let settled = false;
      const open = () => {
        const rec = new Ctor();
        this.rec = rec;
        rec.lang = 'en-US';
        rec.continuous = true;
        rec.interimResults = true;
        try { (rec as any).maxAlternatives = 5; } catch { /* not supported */ }
        rec.onstart = () => {
          this.running = true;
          this.stateCb?.({ state: 'listening' });
          if (!settled) { settled = true; resolve(); }
        };
        rec.onresult = (e: any) => {
          let interim = '';
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const r = e.results[i];
            const text = pickAlternative(r);
            if (!text) continue;
            if (r.isFinal) this.finalCb?.({ text });
            else interim += (interim ? ' ' : '') + text;
          }
          if (interim) this.partialCb?.({ text: interim });
        };
        rec.onerror = (e: any) => {
          const err = String(e?.error || '');
          if (err === 'not-allowed' || err === 'service-not-allowed') {
            this.wanted = false;
            this.stateCb?.({ state: 'idle', reason: 'not_granted' });
            if (!settled) { settled = true; reject({ code: 'not_granted' }); }
          } else if (err === 'audio-capture') {
            this.wanted = false;
            if (!settled) { settled = true; reject({ code: 'no_microphone' }); }
          }
          // 'no-speech' and 'aborted' are handled by onend (restart while wanted)
        };
        rec.onend = () => {
          this.running = false;
          // Browsers end recognition after silence; keep listening until stop() is called.
          if (this.wanted && this.rec === rec) {
            try { open(); } catch { this.wanted = false; this.stateCb?.({ state: 'idle', reason: 'error' }); }
            return;
          }
          this.stateCb?.({ state: 'idle', reason: 'stopped' });
        };
        try { rec.start(); } catch (err) {
          if (!settled) { settled = true; reject({ code: 'upstream_error' }); }
        }
      };
      open();
    });
  }

  stop(): Promise<void> {
    this.wanted = false;
    const rec = this.rec;
    if (!rec || !this.running) return Promise.resolve();
    return new Promise((resolve) => {
      const prev = rec.onend;
      // Give the recognizer a moment to deliver the last final result.
      const done = () => { resolve(); };
      rec.onend = () => { prev?.call(rec); done(); };
      try { rec.stop(); } catch { done(); }
      setTimeout(done, 1500);
    });
  }

  private abortQuietly() {
    if (!this.rec) return;
    this.wanted = false;
    try { this.rec.onend = null; this.rec.abort(); } catch { /* ignore */ }
    this.rec = null;
    this.running = false;
  }
}

// German messages for refusals the learner can act on. The engine shows its own toast after a
// failed call; the patched toast() picks this message up instead (window.__PREPVIO_AI_MSG).
const AI_MESSAGES: Record<string, string> = {
  not_signed_in: 'Melde dich an, um KI-Feedback zu bekommen.',
  needs_pass: 'KI-Feedback gehört zum Pass. Mit einem Pass bekommst du Bewertungen und neue Aufgaben.',
  needs_plus: 'Gezieltes Schwächen-Training gehört zum Plus-Pass.',
  quota_exhausted: 'Dein KI-Kontingent für diesen Pass ist aufgebraucht. In den Probetests bekommst du weiter Feedback.',
  mock_locked: 'Dieser Probetest ist in deinem Pass nicht enthalten.',
  rate_limited: 'Gerade zu viele Anfragen. Versuch es in ein paar Minuten nochmal.',
  not_configured: 'Die KI-Bewertung ist noch nicht eingeschaltet.',
  too_large: 'Die Antwort ist zu lang für die Bewertung.',
};

function sampleAdapter(endpoint: string) {
  return {
    async json(payload: unknown): Promise<unknown> {
      const r = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await r.json().catch(() => ({}))) as { result?: unknown; code?: string };
      if (!r.ok) {
        const code = body.code || 'upstream_error';
        (window as unknown as { __PREPVIO_AI_MSG?: string | null }).__PREPVIO_AI_MSG = AI_MESSAGES[code] || null;
        throw { code };
      }
      return body.result;
    },
  };
}

export function createRuntime() {
  return {
    use(name: string): Promise<unknown> {
      if (name === 'dictation' && speechRecognitionCtor()) return Promise.resolve(new BrowserDictation());
      if (name === 'sample' && aiAvailable()) return Promise.resolve(sampleAdapter('/api/ai'));
      return Promise.reject({ code: 'unavailable' });
    },
  };
}
