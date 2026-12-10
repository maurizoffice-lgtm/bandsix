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
  it('add-on: +4 mocks only with an active pass, max 10', () => {
    expect(entitlement([p('plus', 0), p('addon', 1)], 2 * D).mocks).toBe(10);
    expect(entitlement([p('basis', 0), p('addon', 1)], 2 * D).mocks).toBe(7);
    expect(entitlement([p('basis', 0), p('addon', 40)], 41 * D).active).toBe(false);
    expect(entitlement([p('plus', 0), p('addon', 1), p('addon', 2)], 3 * D).mocks).toBe(10);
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
  it('hands out the first n mocks in order', () => {
    const c = { order: ['A', 'B', 'C'], mocks: { A: { cw: [{ id: 'a' }] }, B: { cw: [{ id: 'b' }], lcr: [{ id: 'x' }] }, C: { cw: [{ id: 'c' }] } } };
    expect(mockItems(c, 2)).toEqual({ ids: ['A', 'B'], items: { cw: [{ id: 'a' }, { id: 'b' }], lcr: [{ id: 'x' }] } });
  });
});
