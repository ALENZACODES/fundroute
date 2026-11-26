import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_RECEIPTS, safe } from '../src/resolvers/handlers.js';
import { EXAMPLE_ISSUES } from '../src/engine/sample.js';
import { fakes } from './fakes.js';

const ctx = { accountId: 'acc-1', extension: { project: { id: '10000', key: 'FR' } } };
const issueCtx = (key) => ({ ...ctx, extension: { ...ctx.extension, issue: { key } } });

const simplePlan = (issueKey = 'FR-1', amount = '1200') => ({
  costs: [{ id: 'c1', label: 'Wages', issueKey, category: 'Staff', date: '2027-03-01', amount }],
  funds: [{ id: 'f1', name: 'Grant', categories: ['Staff'], start: '2027-01-01', end: '2027-12-31', available: '1000' }],
});
const issue = (key, projectKey = 'FR') => ({ key, summary: `Work ${key}`, status: 'To Do', projectKey });

test('refuses to work outside a project or without access', async () => {
  const { h, jira } = fakes();
  await assert.rejects(h.getState({ context: {} }), /Open FundRoute from a Jira project/);
  jira.perms = { BROWSE_PROJECTS: false };
  await assert.rejects(h.getState({ context: ctx }), /do not have access/);
});

test('starts empty and reports what the user may edit', async () => {
  const { h, jira } = fakes();
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: false };
  const s = await h.getState({ context: ctx });
  assert.deepEqual(s.plan, { costs: [], funds: [] });
  assert.equal(s.canEditCosts, true);
  assert.equal(s.canEditFunds, false);
  assert.deepEqual(s.limits, { costs: 20, funds: 5 });
});

test('saves a plan, keyed by the project from the Forge context, not the page', async () => {
  const { h, data } = fakes();
  await h.savePlan({ context: ctx, payload: { plan: simplePlan(), projectId: 'someone-else' } });
  assert.deepEqual([...data.keys()], ['plan:10000']);
  assert.equal(data.get('plan:10000').costs[0].amountCents, 120_000);
});

test('will not save invalid input and says which fields', async () => {
  const { h } = fakes();
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', 'abc') } }), (e) => e.details[0].field === 'amount');
});

test('only project admins change funding pots; editors can still change costs', async () => {
  const { h, jira } = fakes();
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: false };
  const p = simplePlan();
  p.funds[0].available = '2000';
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: p } }), /Only a project administrator can change funding pots/);
  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '900') } });
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: false, ADMINISTER_PROJECTS: false };
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '800') } }), /permission to edit work items/);
});

test('stops with incomplete inputs when a linked work item is missing or elsewhere', async () => {
  const { h, jira } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  const p = simplePlan('FR-2');
  let out = await h.run({ context: ctx, payload: { plan: p } });
  assert.equal(out.state, 'incomplete');
  assert.equal(out.result, undefined);
  assert.match(out.problems[0].text, /FR-2 cannot be found, or you do not have permission/);
  jira.issues['FR-2'] = issue('FR-2', 'OTHER');
  out = await h.run({ context: ctx, payload: { plan: p } });
  assert.match(out.problems[0].text, /belongs to project OTHER/);
});

test('runs a draft without saving it, with a verified result and explanations', async () => {
  const { h, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  const out = await h.run({ context: ctx, payload: { plan: simplePlan() } });
  assert.equal(out.state, 'ok');
  assert.equal(out.result.shortfallCents, 20_000);
  assert.equal(out.verification.ok, true);
  assert.equal(out.issues['FR-1'].summary, 'Work FR-1');
  assert.equal(out.options.c1[0].state, 'pays');
  assert.equal(data.size, 0);
});

test('returns field errors for an invalid draft instead of a result', async () => {
  const { h } = fakes();
  const out = await h.run({ context: ctx, payload: { plan: simplePlan('FR-1', '-3') } });
  assert.equal(out.state, 'invalid');
  assert.equal(out.errors[0].field, 'amount');
});

test('receipts record inputs and result, and later changes make them out of date', async () => {
  const { h, jira } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  const { receipt } = await h.saveReceipt({ context: ctx, payload: { note: 'Board meeting' } });
  assert.equal(receipt.summary.shortfallCents, 20_000);
  let out = await h.run({ context: ctx, payload: {} });
  assert.equal(out.comparison.current, true);

  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '1000') } });
  out = await h.run({ context: ctx, payload: {} });
  assert.equal(out.comparison.current, false);
  assert.deepEqual(out.comparison.diff.costs.map((d) => d.text), ['Wages: amount CAD 1,200.00 to CAD 1,000.00']);
  assert.equal(out.comparison.delta.shortfallCents, -20_000);

  const full = await h.getReceipt({ context: ctx, payload: { id: receipt.id } });
  assert.equal(full.note, 'Board meeting');
  assert.equal(full.savedBy, 'acc-1');
  assert.equal(full.verified, true);
  assert.equal(full.issues['FR-1'].summary, 'Work FR-1');

  jira.perms = { BROWSE_PROJECTS: true };
  await assert.rejects(h.saveReceipt({ context: ctx, payload: {} }), /permission to edit work items/);
});

test('will not save a receipt for a plan with missing work items', async () => {
  const { h } = fakes();
  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-9') } });
  await assert.rejects(h.saveReceipt({ context: ctx, payload: {} }), /cannot be run yet/);
});

test(`keeps the latest ${MAX_RECEIPTS} receipts, newest first`, async () => {
  const { h, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  for (let i = 0; i < MAX_RECEIPTS + 3; i++) await h.saveReceipt({ context: ctx, payload: {} });
  const list = data.get('receipts:10000');
  assert.equal(list.length, MAX_RECEIPTS);
  assert.ok(list[0].savedAt > list[1].savedAt);
});

test('loading the example twice reuses the example work items', async () => {
  const { h, created } = fakes();
  const first = await h.loadExample({ context: ctx });
  assert.equal(first.created, EXAMPLE_ISSUES.length);
  const second = await h.loadExample({ context: ctx });
  assert.equal(second.created, 0);
  assert.equal(second.reused, EXAMPLE_ISSUES.length);
  assert.equal(created.length, EXAMPLE_ISSUES.length);
  const out = await h.run({ context: ctx, payload: {} });
  assert.equal(out.result.shortfallCents, 150_000);
});

test('only admins can load the example', async () => {
  const { h, jira } = fakes();
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true };
  await assert.rejects(h.loadExample({ context: ctx }), /Only a project administrator/);
});

test('the work item panel shows how the last receipt pays this item', async () => {
  const { h } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  let v = await h.issueView({ context: issueCtx('FR-1') });
  assert.deepEqual(v.lines, []);
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  v = await h.issueView({ context: issueCtx('FR-1') });
  assert.equal(v.receipt, null);
  await h.saveReceipt({ context: ctx, payload: {} });
  v = await h.issueView({ context: issueCtx('FR-1') });
  assert.equal(v.receipt.current, true);
  assert.deepEqual(v.receipt.lines[0], { label: 'Wages', amount: 'CAD 1,200.00', short: 'CAD 200.00', paidBy: ['Grant: CAD 1,000.00'] });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '900') } });
  v = await h.issueView({ context: issueCtx('FR-1') });
  assert.equal(v.receipt.current, false);
});

test('errors reach the page as messages, never as stack traces', async () => {
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.deepEqual(await safe(async () => { throw new Error('socket hang up at 10.0.0.1'); })({}), {
      ok: false,
      error: 'Something went wrong. Try again, and check the app logs if it keeps happening.',
    });
  } finally {
    console.error = quiet;
  }
  const { h } = fakes();
  const res = await safe(h.getState)({ context: {} });
  assert.deepEqual(res, { ok: false, error: 'Open FundRoute from a Jira project.', details: null });
  assert.equal((await safe(async () => 5)({})).data, 5);
});
