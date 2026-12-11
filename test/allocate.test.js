import test from 'node:test';
import assert from 'node:assert/strict';
import { allocate, fundOrder } from '../src/engine/allocate.js';
import { verifyAllocation } from '../src/engine/verify.js';
import { blockReasons } from '../src/engine/eligibility.js';
import { examplePlan } from '../src/engine/sample.js';
import { normalizePlan } from '../src/engine/model.js';
import { bruteForceMax, cost, fund, plan, rng } from './helpers.js';
import { CATEGORIES } from '../src/engine/model.js';

test('funds everything when the rules allow it', () => {
  const p = plan([fund('a', ['Staff'], 1000), fund('b', ['Equipment'], 500)], [cost('1', 'Staff', 1000), cost('2', 'Equipment', 400)]);
  const r = allocate(p);
  assert.equal(r.status, 'funded');
  assert.equal(r.allocatedCents, 1400);
  assert.deepEqual(r.groups, []);
  assert.ok(verifyAllocation(p, r).ok);
});

test('a made up case where the totals balance and labour is still short by CAD 2,000', () => {
  const p = plan(
    [fund('lab', ['Staff'], 1_000_000), fund('eq', ['Equipment'], 1_000_000)],
    [cost('w', 'Staff', 1_200_000, '2027-06-01', 'Labour'), cost('e', 'Equipment', 800_000, '2027-06-01', 'Equipment')],
  );
  const r = allocate(p);
  assert.equal(r.demandCents, r.availableCents);
  assert.equal(r.shortfallCents, 200_000);
  assert.equal(r.groups.length, 1);
  assert.deepEqual(r.groups[0].costIds, ['w']);
  assert.deepEqual(r.groups[0].fundIds, ['lab']);
  assert.equal(r.groups[0].gapCents, 200_000);
  assert.equal(r.groups[0].idleFunds[0].fundId, 'eq');
  assert.equal(r.groups[0].idleFunds[0].leftCents, 200_000);
  assert.match(r.groups[0].sentence, /Labour need CAD 12,000.00, but the only pots allowed to pay for them \(Fund lab\) hold CAD 10,000.00 in total, so CAD 2,000.00 cannot be covered/);
  assert.ok(verifyAllocation(p, r).ok);
});

test('a cost with no eligible pot at all is its own group', () => {
  const p = plan([fund('a', ['Staff'], 5000)], [cost('1', 'Staff', 1000), cost('2', 'Travel', 700, '2027-06-01', 'Bus fares')]);
  const r = allocate(p);
  assert.equal(r.shortfallCents, 700);
  assert.equal(r.groups.length, 1);
  assert.deepEqual(r.groups[0].fundIds, []);
  assert.equal(r.groups[0].sentence, 'No funding pot is allowed to pay for Bus fares (CAD 7.00).');
});

test('date windows include both end days and nothing outside them', () => {
  const f = fund('a', ['Staff'], 10_000, '2027-01-01', '2027-03-31');
  for (const [date, ok] of [['2026-12-31', false], ['2027-01-01', true], ['2027-03-31', true], ['2027-04-01', false]]) {
    const r = allocate(plan([f], [cost('1', 'Staff', 100, date)]));
    assert.equal(r.allocatedCents, ok ? 100 : 0, date);
  }
  assert.equal(blockReasons(f, { ...cost('1', 'Staff', 1, '2026-12-31'), label: 'X' })[0].code, 'before');
  assert.equal(blockReasons(f, { ...cost('1', 'Staff', 1, '2027-04-01'), label: 'X' })[0].code, 'after');
});

test('a cost can be split across pots to the cent', () => {
  const p = plan([fund('a', ['Staff'], 333), fund('b', ['Staff'], 334)], [cost('1', 'Staff', 667)]);
  const r = allocate(p);
  assert.equal(r.status, 'funded');
  assert.deepEqual(r.allocations.map((a) => a.cents).sort((x, y) => x - y), [333, 334]);
});

test('finds the allocation a first come, first served approach misses', () => {
  // Paying Staff from the flexible pot first would strand the Equipment cost.
  const p = plan(
    [fund('flex', ['Staff', 'Equipment'], 1000), fund('staff', ['Staff'], 1000)],
    [cost('s', 'Staff', 1000), cost('e', 'Equipment', 1000)],
  );
  const r = allocate(p);
  assert.equal(r.status, 'funded');
  assert.deepEqual(r.allocations.find((a) => a.costId === 'e'), { fundId: 'flex', costId: 'e', cents: 1000 });
});

test('uses the pot that closes first when there is a choice', () => {
  const early = fund('early', ['Staff'], 1000, '2027-01-01', '2027-06-30');
  const late = fund('late', ['Staff'], 1000, '2027-01-01', '2027-12-31');
  assert.deepEqual(fundOrder([late, early]), ['early', 'late']);
  const r = allocate(plan([late, early], [cost('1', 'Staff', 600, '2027-03-01')]));
  assert.deepEqual(r.allocations, [{ fundId: 'early', costId: '1', cents: 600 }]);
});

test('the example plan: CAD 27,500 on both sides, CAD 1,500 short, one group', () => {
  const p = normalizePlan(examplePlan()).plan;
  const r = allocate(p);
  assert.equal(r.demandCents, 2_750_000);
  assert.equal(r.availableCents, 2_750_000);
  assert.equal(r.shortfallCents, 150_000);
  assert.equal(r.groups.length, 1);
  assert.deepEqual(r.groups[0].costIds, ['c1', 'c2', 'c5', 'c6']);
  assert.deepEqual(r.groups[0].fundIds, ['f1', 'f3']);
  assert.equal(r.groups[0].idleFunds[0].fundId, 'f2');
  assert.ok(verifyAllocation(p, r).ok);
});

test('two separate shortages are reported as two groups', () => {
  const p = plan(
    [fund('a', ['Staff'], 100), fund('b', ['Rent'], 100)],
    [cost('1', 'Staff', 150), cost('2', 'Rent', 130)],
  );
  const r = allocate(p);
  assert.equal(r.groups.length, 2);
  assert.deepEqual(r.groups.map((g) => g.gapCents), [50, 30]);
});

test('matches a brute force answer on 400 random small plans, and every result verifies', () => {
  const rand = rng(20261126);
  const pick = (xs) => xs[Math.floor(rand() * xs.length)];
  const cats = CATEGORIES.slice(0, 4);
  const months = ['2027-01-15', '2027-03-15', '2027-06-15', '2027-09-15', '2027-12-15'];
  for (let t = 0; t < 400; t++) {
    const funds = Array.from({ length: 1 + Math.floor(rand() * 5) }, (_, i) => {
      const a = Math.floor(rand() * 5);
      const b = a + Math.floor(rand() * (5 - a));
      return fund(`f${i}`, [...new Set([pick(cats), pick(cats)])], 1 + Math.floor(rand() * 50_000), months[a].slice(0, 8) + '01', months[b].slice(0, 8) + '28');
    });
    const costs = Array.from({ length: 1 + Math.floor(rand() * 8) }, (_, j) => cost(`c${j}`, pick(cats), 1 + Math.floor(rand() * 30_000), pick(months)));
    const p = plan(funds, costs);
    const r = allocate(p);
    assert.equal(r.allocatedCents, bruteForceMax(p), `case ${t}`);
    const v = verifyAllocation(p, r);
    assert.ok(v.ok, `case ${t}: ${JSON.stringify(v.checks.filter((c) => !c.ok))}`);
  }
});

test('handles the full size of this version quickly', () => {
  const funds = Array.from({ length: 5 }, (_, i) => fund(`f${i}`, CATEGORIES.slice(i, i + 4), 3_000_000 + i * 12_345));
  const costs = Array.from({ length: 20 }, (_, j) => cost(`c${j}`, CATEGORIES[j % 8], 500_000 + j * 9_999));
  const p = plan(funds, costs);
  const t0 = performance.now();
  const r = allocate(p);
  assert.ok(performance.now() - t0 < 500);
  assert.equal(r.allocatedCents, bruteForceMax(p));
});

test('when money is short, the latest planned cost is left uncovered first', () => {
  const p = plan(
    [fund('a', ['Staff'], 1500)],
    [cost('late', 'Staff', 1000, '2027-09-01'), cost('early', 'Staff', 1000, '2027-02-01'), cost('mid', 'Staff', 1000, '2027-05-01')],
  );
  const r = allocate(p);
  const short = Object.fromEntries(r.perCost.map((x) => [x.costId, x.shortCents]));
  assert.deepEqual(short, { late: 1000, early: 0, mid: 500 });
});

test('a pot left idle is explained in one sentence', () => {
  const p = normalizePlan(examplePlan()).plan;
  const g = allocate(p).groups[0];
  assert.equal(g.idleFunds[0].sentence, 'Example equipment fund still has CAD 1,500.00 left, but it may only pay for Equipment and Supplies costs, and none of these costs is in those categories.');
});

test('the answer does not depend on the order of the rows', () => {
  const funds = [fund('a', ['Staff', 'Supplies'], 1500), fund('b', ['Staff'], 1500), fund('c', ['Supplies'], 700)];
  const costs = [cost('w', 'Staff', 1800), cost('s', 'Supplies', 1200), cost('x', 'Staff', 600), cost('y', 'Staff', 600)];
  const flat = (r) => r.allocations.map((a) => `${a.fundId}>${a.costId}:${a.cents}`).sort();
  const covered = (r) => Object.fromEntries(r.perCost.map((x) => [x.costId, x.coveredCents]));
  const baseR = allocate(plan(funds, costs));
  for (const [f, c] of [[[...funds].reverse(), costs], [funds, [...costs].reverse()], [[funds[1], funds[2], funds[0]], [costs[2], costs[3], costs[0], costs[1]]]]) {
    const r = allocate(plan(f, c));
    assert.deepEqual(covered(r), covered(baseR));
    assert.deepEqual(flat(r), flat(baseR));
    assert.deepEqual(r.groups.map((g) => [...g.costIds].sort()), baseR.groups.map((g) => [...g.costIds].sort()));
  }
});

test('equal costs competing for one pot: the lower id is paid first, whatever the row order', () => {
  const funds = [fund('p', ['Staff'], 1000)];
  const one = allocate(plan(funds, [cost('b', 'Staff', 1000), cost('a', 'Staff', 1000)]));
  const two = allocate(plan(funds, [cost('a', 'Staff', 1000), cost('b', 'Staff', 1000)]));
  const covered = (r) => r.perCost.filter((x) => x.coveredCents > 0).map((x) => x.costId);
  assert.deepEqual(covered(one), ['a']);
  assert.deepEqual(covered(two), ['a']);
  assert.deepEqual(one.perCost.map((x) => x.costId), ['b', 'a'], 'results stay in row order');
});
