// Pin a non-UTC zone so the local-time checks mean the same thing on every machine, including UTC CI runners.
process.env.TZ = 'America/Toronto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { blankCost, comparisonText, deltaText, fromDraft, groupTitle, headline, outFromError, sameDraft, stateLabel, statusLabel, toDraft } from '../src/frontend/view.js';
import { friendlyDate, friendlyDateTime } from '../src/engine/dates.js';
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
  assert.equal(headline({ state: 'invalid', errors: [1, 2] }).text, '2 fields need attention before the plan can be checked.');
  assert.equal(headline({ state: 'incomplete' }).title, 'Inputs are incomplete');
  const short = (available) => ({ state: 'ok', result: { status: 'short', demandCents: 1000, availableCents: available, allocatedCents: 800, shortfallCents: 200 } });
  assert.equal(headline(short(1000)).title, 'CAD 2.00 cannot be covered, even though the totals balance');
  assert.equal(headline(short(800)).title, 'CAD 2.00 cannot be covered');
  assert.equal(headline({ state: 'ok', result: { status: 'funded', demandCents: 5, availableCents: 9, allocatedCents: 5, shortfallCents: 0 } }).appearance, 'success');
});

test('comparison and delta sentences', () => {
  assert.equal(comparisonText(null), 'No receipt saved yet.');
  const saved = comparisonText({ current: true, savedAt: '2026-12-01T15:04:00.000Z' });
  assert.match(saved, /^Matches the receipt saved Dec 1, 2026, \d{2}:\d{2} \S/);
  assert.doesNotMatch(saved, /15:04 UTC/);
  assert.equal(deltaText({ allocatedCents: 0, shortfallCents: 0 }), 'Same result as that receipt.');
});

test('plain words for dates, states and statuses', () => {
  assert.equal(friendlyDate('2027-03-15'), 'Mar 15, 2027');
  assert.equal(friendlyDate('2027-12-01'), 'Dec 1, 2027');
  assert.equal(friendlyDate(''), '');
  assert.equal(friendlyDate('not a date'), 'not a date');
  const stamp = friendlyDateTime('2026-12-01T15:04:00.000Z');
  assert.match(stamp, /^Dec 1, 2026, \d{2}:\d{2} \S/);
  assert.doesNotMatch(stamp, /15:04 UTC$/);
  assert.notEqual(stamp.endsWith('UTC') && stamp.includes('15:04'), true);
  assert.deepEqual(['pays', 'blocked', 'unused', 'empty'].map(stateLabel), ['Pays', 'Not allowed', 'Allowed, not needed', 'Allowed, no money left']);
  assert.deepEqual(['funded', 'short'].map(statusLabel), ['Fully funded', 'Short']);
  assert.equal(groupTitle({ gapCents: 150_000 }), 'Why CAD 1,500.00 cannot be covered');
});

test('a refused save is shown as field errors or as incomplete inputs, never as zero fields', () => {
  const fields = outFromError([{ where: 'cost 1', field: 'label', message: 'Give the cost line a short name.' }]);
  assert.equal(fields.state, 'invalid');
  assert.equal(fields.errors.length, 1);
  const missing = outFromError([{ issueKey: 'FR-9', text: 'FR-9 cannot be found, or you do not have permission to see it.' }]);
  assert.equal(missing.state, 'incomplete');
  assert.equal(missing.problems[0].issueKey, 'FR-9');
  assert.equal(headline(missing).title, 'Inputs are incomplete');
  assert.equal(outFromError(undefined), null);
  assert.equal(outFromError([]), null);
});
