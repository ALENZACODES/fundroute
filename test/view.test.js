import test from 'node:test';
import assert from 'node:assert/strict';
import { blankCost, comparisonText, deltaText, fromDraft, headline, sameDraft, toDraft } from '../src/frontend/view.js';
import { normalizePlan } from '../src/engine/model.js';
import { examplePlan } from '../src/engine/sample.js';

test('drafts round trip through the server format without losing cents', () => {
  const p = normalizePlan(examplePlan()).plan;
  const d = toDraft(p);
  assert.equal(d.costs[0].amount, '12000.00');
  const back = normalizePlan(fromDraft(d));
  assert.deepEqual(back.errors, []);
  assert.deepEqual(back.plan, p);
  assert.ok(sameDraft(d, toDraft(p)));
  assert.ok(!sameDraft(d, { ...d, costs: [...d.costs, blankCost(d)] }));
});

test('new rows get ids that do not clash', () => {
  const d = { costs: [], funds: [] };
  const ids = new Set();
  for (let i = 0; i < 50; i++) {
    const c = blankCost(d);
    d.costs.push(c);
    ids.add(c.id);
  }
  assert.equal(ids.size, 50);
});

test('headline wording for each state', () => {
  assert.equal(headline({ state: 'invalid', errors: [1, 2] }).text, '2 field(s) need attention before the plan can be checked.');
  assert.equal(headline({ state: 'incomplete' }).title, 'Inputs are incomplete');
  const short = (available) => ({ state: 'ok', result: { status: 'short', demandCents: 1000, availableCents: available, allocatedCents: 800, shortfallCents: 200 } });
  assert.equal(headline(short(1000)).title, 'CAD 2.00 cannot be covered, even though the totals balance');
  assert.equal(headline(short(800)).title, 'CAD 2.00 cannot be covered');
  assert.equal(headline({ state: 'ok', result: { status: 'funded', demandCents: 5, availableCents: 9, allocatedCents: 5, shortfallCents: 0 } }).appearance, 'success');
});

test('comparison and delta sentences', () => {
  assert.equal(comparisonText(null), 'No receipt saved yet.');
  assert.equal(comparisonText({ current: true, savedAt: '2026-12-01T15:04:00.000Z' }), 'Matches the receipt saved 2026-12-01 15:04 UTC.');
  assert.equal(deltaText({ allocatedCents: 0, shortfallCents: 0 }), 'Same result as that receipt.');
});
