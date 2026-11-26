import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_COSTS, MAX_FUNDS, normalizePlan } from '../src/engine/model.js';
import { isDate } from '../src/engine/dates.js';
import { examplePlan } from '../src/engine/sample.js';

const fields = (errors) => errors.map((e) => `${e.where}.${e.field}`);

test('the example plan is valid', () => {
  assert.deepEqual(normalizePlan(examplePlan()).errors, []);
});

test('checks calendar dates properly', () => {
  assert.ok(isDate('2028-02-29'));
  assert.ok(!isDate('2027-02-29'));
  assert.ok(!isDate('2027-13-01'));
  assert.ok(!isDate('27-01-01'));
});

test('lists every bad field with where it is', () => {
  const { errors } = normalizePlan({
    costs: [{ id: 'a', label: '', issueKey: 'fr 12', category: 'Snacks', date: '2027-02-30', amount: '-1' }],
    funds: [{ id: 'x', name: '', categories: [], start: '2027-05-01', end: '2027-01-01', available: 'lots' }],
  });
  assert.deepEqual(fields(errors).sort(), [
    'cost 1.amount',
    'cost 1.category',
    'cost 1.date',
    'cost 1.issueKey',
    'cost 1.label',
    'fund 1.available',
    'fund 1.categories',
    'fund 1.end',
    'fund 1.name',
  ]);
});

test('normalizes work item keys and amounts typed as text', () => {
  const { plan, errors } = normalizePlan({
    costs: [{ id: 'a', label: 'Wages', issueKey: ' fr-7 ', category: 'Staff', date: '2027-03-01', amount: '1,000.25' }],
    funds: [{ id: 'f', name: 'Grant', categories: ['Supplies', 'Staff', 'Staff'], start: '2027-01-01', end: '2027-12-31', available: '500' }],
  });
  assert.deepEqual(errors, []);
  assert.equal(plan.costs[0].issueKey, 'FR-7');
  assert.equal(plan.costs[0].amountCents, 100_025);
  assert.deepEqual(plan.funds[0].categories, ['Staff', 'Supplies']);
});

test('catches duplicates: ids, fund names and the same cost entered twice', () => {
  const c = { label: 'Wages', issueKey: 'FR-1', category: 'Staff', date: '2027-03-01', amount: '10' };
  const f = { name: 'Grant', categories: ['Staff'], start: '2027-01-01', end: '2027-12-31', available: '5' };
  const { errors } = normalizePlan({ costs: [{ id: 'a', ...c }, { id: 'a', ...c }], funds: [{ id: 'f1', ...f }, { id: 'f2', ...f }] });
  const got = fields(errors);
  assert.ok(got.includes('cost 2.id'));
  assert.ok(got.includes('cost 2.issueKey'));
  assert.ok(got.includes('fund 2.name'));
});

test('enforces the size limits of this version', () => {
  const c = (i) => ({ id: `c${i}`, label: `Cost ${i}`, category: 'Staff', date: '2027-03-01', amount: '1' });
  const f = (i) => ({ id: `f${i}`, name: `Fund ${i}`, categories: ['Staff'], start: '2027-01-01', end: '2027-12-31', available: '1' });
  const { errors, plan } = normalizePlan({
    costs: Array.from({ length: MAX_COSTS + 1 }, (_, i) => c(i)),
    funds: Array.from({ length: MAX_FUNDS + 1 }, (_, i) => f(i)),
  });
  assert.deepEqual(fields(errors).sort(), ['plan.costs', 'plan.funds']);
  assert.equal(plan.costs.length, MAX_COSTS);
  assert.equal(plan.funds.length, MAX_FUNDS);
});
