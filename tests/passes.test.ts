import { describe, expect, it } from 'vitest';
import { entitlement, type Purchase } from '../functions/_lib/passes';
import { parseVouchers } from '../functions/api/voucher';
import { mockItems } from '../functions/api/mocks';

const D = 86_400_000;
const p = (product: Purchase['product'], day: number): Purchase => ({ product, created_at: day * D });

describe('passes', () => {
  it('nothing bought: nothing open', () => {
    expect(entitlement([], 0).active).toBe(false);
  });
  it('basis: 3 mocks for 30 days, error book, no weakness training', () => {
    const e = entitlement([p('basis', 0)], 10 * D);
    expect(e).toMatchObject({ active: true, plan: 'basis', mocks: 3, aiTrain: 15, errorBook: true, weakTraining: false, expiresAt: 30 * D });
    expect(entitlement([p('basis', 0)], 30 * D).active).toBe(false);
  });
  it('upgrade basis -> plus keeps the end date and opens 6 mocks', () => {
    const e = entitlement([p('basis', 0), p('plus', 10)], 11 * D);
    expect(e).toMatchObject({ plan: 'plus', mocks: 6, weakTraining: true, expiresAt: 30 * D });
  });
  it('mock test pack: sold on its own, next 4 tests, 30 days from purchase', () => {
    expect(entitlement([p('plus', 0), p('addon', 1)], 2 * D).mocks).toBe(10);
    expect(entitlement([p('basis', 0), p('addon', 1)], 2 * D)).toMatchObject({ mocks: 7, open: [0, 1, 2, 3, 4, 5, 6] });
    // without a pass: only the pack's own tests, no training features
    const solo = entitlement([p('addon', 0)], 1 * D);
    expect(solo).toMatchObject({ active: false, plan: null, mocks: 4, open: [0, 1, 2, 3], errorBook: false, aiTrain: 0, packUntil: 30 * D, mockSince: 0 });
    expect(entitlement([p('addon', 0)], 30 * D).mocks).toBe(0);
    // independent of the pass: the pack outlives an expired pass
    const after = entitlement([p('basis', 0), p('addon', 20)], 35 * D);
    expect(after).toMatchObject({ active: false, open: [3, 4, 5, 6], owned: 7 });
    // a pass bought after a pack adds new tests and reopens all owned ones
    expect(entitlement([p('addon', 0), p('basis', 40)], 41 * D)).toMatchObject({ active: true, open: [0, 1, 2, 3, 4, 5, 6] });
    // never more than 10, never a test twice
    expect(entitlement([p('plus', 0), p('addon', 1), p('addon', 2)], 3 * D)).toMatchObject({ mocks: 10, owned: 10 });
    expect(entitlement([p('addon', 0), p('addon', 1), p('addon', 2)], 3 * D).open).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });
  it('extension adds 30 days; after expiry it restarts', () => {
    expect(entitlement([p('basis', 0), p('extend', 20)], 21 * D).expiresAt).toBe(60 * D);
    const late = entitlement([p('basis', 0), p('extend', 45)], 46 * D);
    expect(late).toMatchObject({ active: true, expiresAt: 75 * D, mocks: 3 });
  });
  it('a new pass after expiry keeps owned mocks and adds new ones', () => {
    expect(entitlement([p('basis', 0), p('basis', 40)], 41 * D).mocks).toBe(6);
    expect(entitlement([p('plus', 0), p('plus', 40)], 41 * D).mocks).toBe(10);
  });
});

describe('vouchers', () => {
  it('parses codes', () => {
    const v = parseVouchers('TESTER-PLUS=toefl:plus:30\nielts1=ielts:basis, bad=foo:plus');
    expect(v.get('TESTER-PLUS')).toEqual({ exam: 'toefl', product: 'plus', max: 30 });
    expect(v.get('IELTS1')).toEqual({ exam: 'ielts', product: 'basis', max: 1 });
    expect(v.has('BAD')).toBe(false);
  });
});

describe('mock delivery', () => {
  it('hands out the open mocks', () => {
    const c = { order: ['A', 'B', 'C'], mocks: { A: { cw: [{ id: 'a' }] }, B: { cw: [{ id: 'b' }], lcr: [{ id: 'x' }] }, C: { cw: [{ id: 'c' }] } } };
    expect(mockItems(c, [0, 1])).toEqual({ ids: ['A', 'B'], items: { cw: [{ id: 'a' }, { id: 'b' }], lcr: [{ id: 'x' }] } });
  });
});
