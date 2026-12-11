import test from 'node:test';
import assert from 'node:assert/strict';
import { diffPlans, resultDelta } from '../src/engine/diff.js';
import { fingerprint } from '../src/engine/fingerprint.js';
import { normalizePlan } from '../src/engine/model.js';
import { examplePlan } from '../src/engine/sample.js';

const p = () => normalizePlan(examplePlan()).plan;

test('the fingerprint ignores order and notes but not amounts, rules or dates', () => {
  const a = p();
  const b = { costs: [...a.costs].reverse(), funds: a.funds.map((f) => ({ ...f, note: 'changed note' })) };
  assert.equal(fingerprint(a), fingerprint(b));
  assert.notEqual(fingerprint(a), fingerprint({ ...a, costs: a.costs.map((c, i) => (i ? c : { ...c, amountCents: c.amountCents + 1 })) }));
  assert.notEqual(fingerprint(a), fingerprint({ ...a, funds: a.funds.map((f, i) => (i ? f : { ...f, end: '2027-07-01' })) }));
  assert.match(fingerprint(a), /^[0-9a-f]{16}$/);
});

test('describes each change in words', () => {
  const a = p();
  const b = {
    costs: [...a.costs.slice(1).map((c) => (c.id === 'c2' ? { ...c, amountCents: 350_000 } : c))],
    funds: a.funds.map((f) => (f.id === 'f2' ? { ...f, categories: [...f.categories, 'Contractors'] } : f)),
  };
  const d = diffPlans(a, b);
  assert.ok(d.changed);
  assert.deepEqual(d.costs.map((x) => x.text).sort(), ['Cooking instructor fees: amount CAD 4,000.00 to CAD 3,500.00', 'Program coordinator wages removed']);
  assert.deepEqual(d.funds.map((x) => x.text), ['Example equipment fund: categories Equipment, Supplies to Equipment, Supplies, Contractors']);
  assert.equal(diffPlans(a, a).changed, false);
});

test('reports how the result moved', () => {
  assert.deepEqual(resultDelta({ allocatedCents: 100, shortfallCents: 50, status: 'short' }, { allocatedCents: 150, shortfallCents: 0, status: 'funded' }), {
    allocatedCents: 50,
    shortfallCents: -50,
    statusBefore: 'short',
    statusAfter: 'funded',
  });
});

import { revision } from '../src/engine/fingerprint.js';

test('the saved-document revision covers notes, order and every field', () => {
  const a = p();
  assert.match(revision(a), /^[0-9a-f]{16}$/);
  assert.equal(revision(a), revision(structuredClone(a)));
  assert.notEqual(revision(a), revision({ ...a, costs: [...a.costs].reverse() }));
  assert.notEqual(revision(a), revision({ ...a, funds: [...a.funds].reverse() }));
  assert.notEqual(revision(a), revision({ ...a, funds: a.funds.map((f, i) => (i ? f : { ...f, note: 'Rule text from the grant letter' })) }));
});

test('a changed funding rule note shows up as a fund change', () => {
  const a = p();
  const b = { ...a, funds: a.funds.map((f, i) => (i ? f : { ...f, note: 'New rule source' })) };
  const d = diffPlans(a, b);
  assert.equal(d.changed, true);
  assert.equal(d.funds.length, 1);
  assert.match(d.funds[0].text, /note/i);
});

test('a change of row order alone is listed in words', () => {
  const a = p();
  const costsFlipped = diffPlans(a, { ...a, costs: [...a.costs].reverse() });
  assert.deepEqual(costsFlipped.costs.map((x) => x.text), ['Cost line order changed']);
  assert.equal(costsFlipped.changed, true);
  const fundsFlipped = diffPlans(a, { ...a, funds: [...a.funds].reverse() });
  assert.deepEqual(fundsFlipped.funds.map((x) => x.text), ['Funding pot order changed']);
  assert.equal(diffPlans(a, a).changed, false);
  // Removing a row is not reported as a reorder.
  const removed = diffPlans(a, { ...a, costs: a.costs.slice(1) });
  assert.ok(!removed.costs.some((x) => x.change === 'reordered'));
});
