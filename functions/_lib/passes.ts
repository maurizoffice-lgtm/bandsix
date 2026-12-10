// What a person may use, computed from their purchases (one list per test: TOEFL and IELTS separately).
//
// Products (prices live in the shop, not here):
// - basis:  30-day pass, 3 mock tests, error book, AI feedback in mocks + 15 in training
// - plus:   30-day pass, 6 mock tests, also weakness training, AI feedback in mocks + 40 in training
//           bought during an active basis pass = upgrade: remaining days stay the same
// - addon:  +4 mock tests for an active pass, valid until the pass ends
// - extend: +30 days for the current pass (an expired pass restarts from the day of purchase)
// A new pass after an old one expired keeps the mock tests already owned and adds the new ones,
// so nobody buys the same test twice. Mock tests open in a fixed order (A, B, C, ...).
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
  active: boolean;
  plan: 'basis' | 'plus' | null;
  expiresAt: number | null;
  /** Number of mock tests open, counted from the first. */
  mocks: number;
  /** AI gradings in training included per pass period. */
  aiTrain: number;
  errorBook: boolean;
  weakTraining: boolean;
  /** Pass started at (for counting AI use within the current period). */
  since: number | null;
}

export const NONE: Entitlement = {
  active: false, plan: null, expiresAt: null, mocks: 0, aiTrain: 0, errorBook: false, weakTraining: false, since: null,
};

export function entitlement(purchases: Purchase[], t: number): Entitlement {
  let plan: 'basis' | 'plus' | null = null;
  let expires = 0;
  let since = 0;
  let mocks = 0;
  let owned = 0; // mock tests owned from earlier passes
  const sorted = [...purchases].sort((a, b) => a.created_at - b.created_at);
  for (const p of sorted) {
    if (p.created_at > t) break;
    const active = plan !== null && p.created_at < expires;
    if (p.product === 'basis' || p.product === 'plus') {
      if (active) {
        if (p.product === 'plus' && plan === 'basis') {
          plan = 'plus';
          mocks = Math.min(MAX_MOCKS, mocks + (PLAN.plus.mocks - PLAN.basis.mocks));
        } else {
          expires += PASS_DAYS * DAY; // same or lower plan again: counts as extension
        }
      } else {
        owned = Math.max(owned, mocks);
        plan = p.product;
        since = p.created_at;
        expires = p.created_at + PASS_DAYS * DAY;
        mocks = Math.min(MAX_MOCKS, owned + PLAN[p.product].mocks);
      }
    } else if (p.product === 'addon') {
      if (active) mocks = Math.min(MAX_MOCKS, mocks + ADDON_MOCKS);
    } else if (p.product === 'extend') {
      if (active) expires += PASS_DAYS * DAY;
      else if (plan) {
        since = p.created_at;
        expires = p.created_at + PASS_DAYS * DAY;
      }
    }
  }
  if (!plan) return { ...NONE };
  const active = t < expires;
  return {
    active,
    plan,
    expiresAt: expires,
    mocks: active ? mocks : 0,
    aiTrain: active ? PLAN[plan].aiTrain : 0,
    errorBook: active,
    weakTraining: active && plan === 'plus',
    since,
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
