import test from 'node:test';
import assert from 'node:assert/strict';
import { allocate } from '../src/engine/allocate.js';
import { verifyAllocation } from '../src/engine/verify.js';
import { cost, fund, plan } from './helpers.js';

const base = () => {
  const p = plan(
    [fund('lab', ['Staff'], 1000), fund('eq', ['Equipment'], 1000)],
    [cost('w', 'Staff', 1200), cost('e', 'Equipment', 800)],
  );
  return { p, r: allocate(p) };
};
const failed = (v) => v.checks.filter((c) => !c.ok).map((c) => c.name);

test('passes an honest result', () => {
  const { p, r } = base();
  assert.deepEqual(failed(verifyAllocation(p, r)), []);
});

test('catches money sent against a category rule', () => {
  const { p, r } = base();
  const bad = { ...r, allocations: [...r.allocations, { fundId: 'eq', costId: 'w', cents: 200 }], allocatedCents: r.allocatedCents + 200, shortfallCents: 0 };
  assert.ok(failed(verifyAllocation(p, bad)).includes("Every allocated amount follows the pot's category and date rules"));
});

test('catches a pot paying more than it holds', () => {
  const { p, r } = base();
  const bad = { ...r, allocations: r.allocations.map((a) => (a.costId === 'w' ? { ...a, cents: 1200 } : a)), allocatedCents: 2000, shortfallCents: 0 };
  assert.ok(failed(verifyAllocation(p, bad)).includes('No pot pays out more than it holds'));
});

test('catches a shortfall claim that is not proven', () => {
  const { p, r } = base();
  const weaker = { ...r, allocations: r.allocations.map((a) => (a.costId === 'e' ? { ...a, cents: 700 } : a)), allocatedCents: r.allocatedCents - 100, shortfallCents: r.shortfallCents + 100 };
  assert.ok(failed(verifyAllocation(p, weaker)).includes('The groups account for the whole shortfall, so no allocation can cover more'));
});

test('catches totals that do not add up', () => {
  const { p, r } = base();
  assert.ok(failed(verifyAllocation(p, { ...r, allocatedCents: r.allocatedCents + 1 })).includes('Totals add up'));
});

test('rejects a shortage group that lists the same cost twice', () => {
  const p = plan([fund('lab', ['Staff'], 10_000)], [cost('a', 'Staff', 10_000)]);
  const bad = {
    status: 'short',
    demandCents: 10_000,
    availableCents: 10_000,
    allocatedCents: 0,
    shortfallCents: 10_000,
    allocations: [],
    perCost: [{ costId: 'a', allocatedCents: 0, shortCents: 10_000 }],
    perFund: [{ fundId: 'lab', paidCents: 0, leftCents: 10_000 }],
    groups: [{ costIds: ['a', 'a'], fundIds: ['lab'], needCents: 20_000, eligibleCents: 10_000, gapCents: 10_000, shortCostIds: ['a'], idleFunds: [], sentence: 'x' }],
  };
  assert.ok(failed(verifyAllocation(p, bad)).length > 0);
});
