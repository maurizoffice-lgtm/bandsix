// What a person may use, computed from their purchases (one list per test: TOEFL and IELTS separately).
//
// Products (prices live in the shop, not here):
// - basis:  30-day pass, 3 mock tests, error book, AI feedback in mocks + 15 in training
// - plus:   30-day pass, 6 mock tests, also weakness training, AI feedback in mocks + 40 in training
//           bought during an active basis pass = upgrade: remaining days stay the same
// - addon:  "Probetest-Paket", sold on its own (no pass needed): the next 4 mock tests not owned yet,
//           open for 30 days from purchase, independent of any pass
// - extend: +30 days for the current pass (an expired pass restarts from the day of purchase)
// A new pass after an old one expired keeps the mock tests already owned and adds the new ones,
// so nobody buys the same test twice. Mock tests are owned in a fixed order (A, B, C, ...);
// a running pass opens every test owned so far, a running pack its own 4.
import { DAY } from './app';

export type Exam = 'toefl' | 'ielts';
export type Product = 'basis' | 'plus' | 'addon' | 'extend';
export const EXAMS: Exam[] = ['toefl', 'ielts'];
export const PRODUCTS: Product[] = ['basis', 'plus', 'addon', 'extend'];
export const PASS_DAYS = 30;
export const MAX_MOCKS = 10;

export const PLAN = {
  basis: { mocks: 3, aiTrain: 15 },
  plus: { mocks: 6, aiTrain: 40 },
} as const;
const ADDON_MOCKS = 4;

export interface Purchase {
  product: Product;
  created_at: number;
}

export interface Entitlement {
  /** A pass (basis or plus) is running: all training tasks, error book, AI in training. */
  active: boolean;
  plan: 'basis' | 'plus' | null;
  expiresAt: number | null;
  /** Number of mock tests open right now (pass and/or mock test packs). */
  mocks: number;
  /** Which mock tests are open (0-based, in the fixed order A, B, C, ...). */
  open: number[];
  /** Mock tests owned so far (indices 0 .. owned-1); a new purchase always adds the next ones. */
  owned: number;
  /** End of the latest running mock test pack (sold on its own, 30 days from purchase). */
  packUntil: number | null;
  /** AI gradings in training included per pass period. */
  aiTrain: number;
  errorBook: boolean;
  weakTraining: boolean;
  /** Pass started at (for counting AI use within the current period). */
  since: number | null;
  /** Start of the earliest running access to mock tests (for counting AI use in mock tests). */
  mockSince: number | null;
}

export const NONE: Entitlement = {
  active: false, plan: null, expiresAt: null, mocks: 0, open: [], owned: 0, packUntil: null,
  aiTrain: 0, errorBook: false, weakTraining: false, since: null, mockSince: null,
};

interface Pack { from: number; to: number; start: number; end: number }

export function entitlement(purchases: Purchase[], t: number): Entitlement {
  let plan: 'basis' | 'plus' | null = null;
  let expires = 0;
  let since = 0;
  let owned = 0; // mock tests owned, from passes and packs, always the first `owned` in order
  const packs: Pack[] = [];
  const sorted = [...purchases].sort((a, b) => a.created_at - b.created_at);
  for (const p of sorted) {
    if (p.created_at > t) break;
    const active = plan !== null && p.created_at < expires;
    if (p.product === 'basis' || p.product === 'plus') {
      if (active) {
        if (p.product === 'plus' && plan === 'basis') {
          plan = 'plus';
          owned = Math.min(MAX_MOCKS, owned + (PLAN.plus.mocks - PLAN.basis.mocks));
        } else {
          expires += PASS_DAYS * DAY; // same or lower plan again: counts as extension
        }
      } else {
        plan = p.product;
        since = p.created_at;
        expires = p.created_at + PASS_DAYS * DAY;
        owned = Math.min(MAX_MOCKS, owned + PLAN[p.product].mocks);
      }
    } else if (p.product === 'addon') {
      // Sold on its own: the next 4 mock tests not owned yet, open for 30 days from purchase.
      const from = owned;
      owned = Math.min(MAX_MOCKS, owned + ADDON_MOCKS);
      if (owned > from) packs.push({ from, to: owned, start: p.created_at, end: p.created_at + PASS_DAYS * DAY });
    } else if (p.product === 'extend') {
      if (active) expires += PASS_DAYS * DAY;
      else if (plan) {
        since = p.created_at;
        expires = p.created_at + PASS_DAYS * DAY;
      }
    }
  }
  const passOn = plan !== null && t < expires;
  const open = new Set<number>();
  let mockSince = passOn ? since : Infinity;
  if (passOn) for (let i = 0; i < owned; i++) open.add(i); // a running pass opens every test ever owned
  let packUntil = 0;
  for (const k of packs) {
    if (t >= k.end) continue;
    for (let i = k.from; i < k.to; i++) open.add(i);
    mockSince = Math.min(mockSince, k.start);
    packUntil = Math.max(packUntil, k.end);
  }
  const list = [...open].sort((a, b) => a - b);
  if (!plan && !packs.length) return { ...NONE, open: [] };
  return {
    active: passOn,
    plan,
    expiresAt: plan ? expires : null,
    mocks: list.length,
    open: list,
    owned,
    packUntil: packUntil || null,
    aiTrain: passOn && plan ? PLAN[plan].aiTrain : 0,
    errorBook: passOn,
    weakTraining: passOn && plan === 'plus',
    since: plan ? since : null,
    mockSince: list.length ? mockSince : null,
  };
}

export async function loadEntitlements(db: D1Database, userId: string, t: number): Promise<Record<Exam, Entitlement>> {
  const rows = await db.prepare('SELECT exam, product, created_at FROM purchases WHERE user_id = ? ORDER BY created_at')
    .bind(userId)
    .all<{ exam: string; product: Product; created_at: number }>();
  const out = {} as Record<Exam, Entitlement>;
  for (const e of EXAMS) out[e] = entitlement(rows.results.filter((r) => r.exam === e), t);
  return out;
}
