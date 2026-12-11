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
  const { h, jira, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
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

  const full = data.get(`receipt:10000:${receipt.id}`);
  assert.equal(full.note, 'Board meeting');
  assert.equal(full.savedBy, 'acc-1');
  assert.equal(full.verified, true);
  assert.equal(full.issues, undefined);                       // no work item titles are kept in a receipt
  assert.ok(!JSON.stringify([...data.values()].filter((v) => v !== data.get('plan:10000'))).includes('Work FR-1'));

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
  // Each receipt has its own storage value, and the ones that fell off the list were deleted.
  const stored = [...data.keys()].filter((k) => k.startsWith('receipt:10000:'));
  assert.deepEqual(stored.sort(), list.map((r) => `receipt:10000:${r.id}`).sort());
});

test('a receipt is its own storage value, so many receipts cannot overflow one value', async () => {
  const { h, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  await h.saveReceipt({ context: ctx, payload: { note: 'x'.repeat(500) } });
  const index = JSON.stringify(data.get('receipts:10000'));
  assert.ok(index.length < 1000, `the list holds only short summaries, not whole receipts (${index.length} bytes)`);
});

test('loading the example twice reuses the example work items', async () => {
  const { h, created } = fakes();
  const first = await h.loadExample({ context: ctx });
  assert.equal(first.created, EXAMPLE_ISSUES.length);
  const second = await h.loadExample({ context: ctx, payload: { replace: true } });
  assert.equal(second.created, 0);
  assert.equal(second.reused, EXAMPLE_ISSUES.length);
  assert.equal(created.length, EXAMPLE_ISSUES.length);
  const out = await h.run({ context: ctx, payload: {} });
  assert.equal(out.result.shortfallCents, 150_000);
});

test('the example is not duplicated when Jira search lags behind the create', async () => {
  const { h, jira, created } = fakes();
  jira.searchLags = true;
  await h.loadExample({ context: ctx });
  const again = await h.loadExample({ context: ctx, payload: { replace: true } });
  assert.equal(again.created, 0);
  assert.equal(created.length, EXAMPLE_ISSUES.length);
});

test('the example makes new work items if the remembered ones were deleted', async () => {
  const { h, jira, created } = fakes();
  await h.loadExample({ context: ctx });
  for (const k of [...created]) delete jira.issues[k];
  const again = await h.loadExample({ context: ctx, payload: { replace: true } });
  assert.equal(again.created, EXAMPLE_ISSUES.length);
});

test('reloading the example will not replace a plan with content unless told to', async () => {
  const { h, data } = fakes();
  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1') } });
  const before = structuredClone(data.get('plan:10000'));
  await assert.rejects(h.loadExample({ context: ctx }), /replaces the plan saved for this project/);
  assert.deepEqual(data.get('plan:10000'), before);
  await h.loadExample({ context: ctx, payload: { replace: true } });
  assert.notDeepEqual(data.get('plan:10000'), before);
});

test('loading the example needs permission to create work items, and Jira refusals are passed on', async () => {
  const { h, jira } = fakes();
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: true, CREATE_ISSUES: false };
  await assert.rejects(h.loadExample({ context: ctx }), /permission to create work items/);
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: true, CREATE_ISSUES: true };
  const { UserError } = await import('../src/resolvers/errors.js');
  jira.createError = new UserError('Jira said: Field "Team" is required.');
  const res = await safe(h.loadExample)({ context: ctx });
  assert.deepEqual(res, { ok: false, error: 'Jira said: Field "Team" is required.', details: null });
});

const shortPlan = () => ({
  costs: [{ id: 'c1', label: 'Wages', issueKey: 'FR-1', category: 'Staff', date: '2027-03-01', amount: '1200' },
          { id: 'c2', label: 'Hall rental', issueKey: 'FR-1', category: 'Rent', date: '2027-06-30', amount: '600' }],
  funds: [{ id: 'f1', name: 'City grant', categories: ['Staff'], start: '2027-01-01', end: '2027-12-31', available: '2000' },
          { id: 'f2', name: 'Rent fund', categories: ['Rent'], start: '2027-01-01', end: '2027-05-31', available: '1000' }],
});

test('a suggested change becomes a work item written by the server, once per suggestion and plan', async () => {
  const { h, jira, created } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  const out = await h.run({ context: ctx, payload: { plan: shortPlan() } });
  const repair = out.repairs.find((r) => r.kind === 'cost date');
  assert.ok(repair);
  const made = await h.createFollowUp({ context: ctx, payload: { plan: shortPlan(), repairKey: repair.key } });
  assert.equal(made.reused, false);
  assert.equal(made.title, 'Move Hall rental (FR-1) to May 31, 2027, inside the dates of Rent fund (covers CAD 600.00)');
  const item = jira.issues[made.key];
  assert.equal(item.summary, made.title);
  assert.match(item.text, /Hall rental need CAD 600.00|No funding pot is allowed to pay for Hall rental/);
  assert.match(item.text, /Suggested change: If Hall rental \(FR-1\) is moved to May 31, 2027/);
  assert.match(item.text, /does not change the plan by itself/);
  assert.match(item.text, /Made from a FundRoute check run on /);
  assert.doesNotMatch(item.text, /fingerprint/);
  const again = await h.createFollowUp({ context: ctx, payload: { plan: shortPlan(), repairKey: repair.key } });
  assert.deepEqual([again.key, again.reused], [made.key, true]);
  assert.equal(created.length, 1);
});

test('a follow up needs permission, a runnable plan and a suggestion that still applies', async () => {
  const { h, jira } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await assert.rejects(h.createFollowUp({ context: ctx, payload: { plan: shortPlan(), repairKey: 'nope' } }), /no longer applies/);
  await assert.rejects(h.createFollowUp({ context: ctx, payload: { plan: simplePlan('FR-404'), repairKey: 'x' } }), /cannot be checked yet/);
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, CREATE_ISSUES: false };
  await assert.rejects(h.createFollowUp({ context: ctx, payload: { plan: shortPlan(), repairKey: 'x' } }), /permission to create work items/);
});

test('work item due dates that differ from the planned date are pointed out', async () => {
  const { h } = fakes({ issues: { 'FR-1': { ...issue('FR-1'), dueDate: '2027-04-01' } } });
  const out = await h.run({ context: ctx, payload: { plan: simplePlan('FR-1') } });
  assert.deepEqual(out.dateNotes, [{ costId: 'c1', issueKey: 'FR-1', plannedDate: '2027-03-01', dueDate: '2027-04-01' }]);
  const same = fakes({ issues: { 'FR-1': { ...issue('FR-1'), dueDate: '2027-03-01' } } });
  assert.deepEqual((await same.h.run({ context: ctx, payload: { plan: simplePlan('FR-1') } })).dateNotes, []);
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
  const auth = Object.assign(new Error('NEEDS_AUTHENTICATION'), { status: 401 });
  await assert.rejects(safe(async () => { throw auth; })({}), /NEEDS_AUTHENTICATION/);
  const res = await safe(h.getState)({ context: {} });
  assert.deepEqual(res, { ok: false, error: 'Open FundRoute from a Jira project.', details: null });
  assert.equal((await safe(async () => 5)({})).data, 5);
});


test('example keys made before a later create failure are remembered', async () => {
  const { h, jira, store, created } = fakes();
  const { UserError } = await import('../src/resolvers/errors.js');
  jira.createError = new UserError('Jira said: Field "Team" is required.');
  jira.createErrorAfter = 2;
  const res = await safe(h.loadExample)({ context: ctx });
  assert.equal(res.ok, false);
  assert.equal(created.length, 2);
  assert.equal(Object.keys((await store.get('example:10000')) || {}).length, 2);
  jira.createError = null;
  const again = await h.loadExample({ context: ctx });
  assert.equal(again.reused, 2);
  assert.equal(again.created, 4);
});

test('the example hall rental has a due date that differs from its planned date', async () => {
  const { h } = fakes();
  await h.loadExample({ context: ctx });
  const out = await h.run({ context: ctx, payload: {} });
  const note = out.dateNotes.find((n) => n.costId === 'c5');
  assert.ok(note);
  assert.equal(note.plannedDate, '2027-05-31');
  assert.equal(note.dueDate, '2027-06-15');
});

test('saved follow-up links are returned in getState so they show after a reload', async () => {
  const { h } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  const out = await h.run({ context: ctx, payload: { plan: shortPlan() } });
  const repair = out.repairs.find((r) => r.kind === 'cost date') || out.repairs[0];
  const made = await h.createFollowUp({ context: ctx, payload: { plan: shortPlan(), repairKey: repair.key } });
  const s = await h.getState({ context: ctx });
  const slot = s.followUps[`${repair.key}|${out.fingerprint}`];
  assert.equal(slot.key, made.key);
});

test('getState leaves out follow-up links to work items the person cannot open', async () => {
  const { h, jira } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  const out = await h.run({ context: ctx, payload: { plan: shortPlan() } });
  const repair = out.repairs[0];
  const made = await h.createFollowUp({ context: ctx, payload: { plan: shortPlan(), repairKey: repair.key } });
  delete jira.issues[made.key];
  const s = await h.getState({ context: ctx });
  assert.equal(s.followUps[`${repair.key}|${out.fingerprint}`], undefined);
});

test('a receipt is refused when the saved plan changed after the result was reviewed', async () => {
  const { h } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  const reviewed = (await h.run({ context: ctx, payload: {} })).fingerprint;
  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '900') } });
  await assert.rejects(h.saveReceipt({ context: ctx, payload: { reviewedVersion: reviewed } }), /is not the one you just checked/);
  const now = (await h.run({ context: ctx, payload: {} })).fingerprint;
  const { receipt } = await h.saveReceipt({ context: ctx, payload: { reviewedVersion: now } });
  assert.equal(receipt.fingerprint, now);
});

test('two receipts saved at once get different ids and both are kept', async () => {
  const { h, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  const [a, b] = await Promise.all([h.saveReceipt({ context: ctx, payload: {} }), h.saveReceipt({ context: ctx, payload: {} })]);
  assert.notEqual(a.receipt.id, b.receipt.id);
  assert.equal(data.get('receipts:10000').length, 2);
});

test('saving a plan that someone else changed after it was opened is refused', async () => {
  const { h } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  const opened = (await h.getState({ context: ctx })).planVersion;
  await h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '900'), baseVersion: opened } });
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '800'), baseVersion: opened } }), /Someone else changed this plan/);
});

test('two clicks on the same suggestion make one work item', async () => {
  const { h, created } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: shortPlan() } });
  const out = await h.run({ context: ctx, payload: {} });
  const repairKey = out.repairs.find((r) => r.kind === 'cost date').key;
  const results = await Promise.allSettled([
    h.createFollowUp({ context: ctx, payload: { repairKey } }),
    h.createFollowUp({ context: ctx, payload: { repairKey } }),
  ]);
  assert.equal(created.length, 1);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length >= 1, true);
  const again = await h.createFollowUp({ context: ctx, payload: { repairKey } });
  assert.equal(again.reused, true);
});

test('a failed create releases the claim and a sign in error reaches Forge', async () => {
  const { h, jira, created } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: shortPlan() } });
  const repairKey = (await h.run({ context: ctx, payload: {} })).repairs.find((r) => r.kind === 'cost date').key;
  jira.createError = Object.assign(new Error('needs sign in'), { status: 401 });
  await assert.rejects(safe(h.createFollowUp)({ context: ctx, payload: { repairKey } }), (e) => e.status === 401);
  jira.createError = null;
  await h.createFollowUp({ context: ctx, payload: { repairKey } });
  assert.equal(created.length, 1);
});

test('the version checks cannot be skipped by leaving the version out', async () => {
  const { h } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  for (const v of [undefined, null, '']) {
    await assert.rejects(h.savePlan({ context: ctx, payload: { plan: simplePlan('FR-1', '900'), baseVersion: v } }), /Someone else changed this plan/);
    await assert.rejects(h.saveReceipt({ context: ctx, payload: { reviewedVersion: v } }), /is not the one you just checked/);
  }
});

test('a follow-up is not created without its explanation when Jira refuses the description', async () => {
  const { h, jira, created } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: shortPlan() } });
  const repairKey = (await h.run({ context: ctx, payload: {} })).repairs.find((r) => r.kind === 'cost date').key;
  jira.createError = new (await import('../src/resolvers/errors.js')).UserError('Jira said: Description is required.');
  await assert.rejects(h.createFollowUp({ context: ctx, payload: { repairKey } }), /Description/);
  assert.equal(created.length, 0);
});

const twoCosts = () => {
  const p = simplePlan();
  p.costs.push({ id: 'c2', label: 'Supplies', issueKey: '', category: 'Staff', date: '2027-04-01', amount: '100' });
  return p;
};

test('a Browse-only user cannot change the funding rule note or anything else', async () => {
  const { h, jira, data } = fakes();
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: false, ADMINISTER_PROJECTS: false };
  const before = JSON.stringify(data.get('plan:10000'));
  const noted = simplePlan();
  noted.funds[0].note = 'Rule source: grant letter, section 4';
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: noted } }), /Only a project administrator can change funding pots/);
  assert.equal(JSON.stringify(data.get('plan:10000')), before);
  // An editor who is not an admin cannot change the note either.
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: false };
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: noted } }), /Only a project administrator/);
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: true };
  const saved = await h.savePlan({ context: ctx, payload: { plan: noted } });
  assert.equal(saved.changed, true);
  assert.equal(saved.plan.funds[0].note, 'Rule source: grant letter, section 4');
});

test('reordering rows is a saved change: it needs edit rights and moves the version', async () => {
  const { h, jira } = fakes();
  const first = await h.savePlan({ context: ctx, payload: { plan: twoCosts() } });
  const flipped = twoCosts();
  flipped.costs.reverse();
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: false, ADMINISTER_PROJECTS: false };
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: flipped } }), /permission to edit work items/);
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: false };
  const second = await h.savePlan({ context: ctx, payload: { plan: flipped } });
  assert.equal(second.changed, true);
  assert.notEqual(second.planVersion, first.planVersion);
  assert.deepEqual(second.plan.costs.map((c) => c.id), ['c2', 'c1']);
});

test('a save made against the version from before a note or an order change is refused', async () => {
  const { h } = fakes();
  await h.savePlan({ context: ctx, payload: { plan: twoCosts() } });
  const opened = (await h.getState({ context: ctx })).planVersion;
  const noted = twoCosts();
  noted.funds[0].note = 'changed by someone else';
  await h.savePlan({ context: ctx, payload: { plan: noted } });
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: twoCosts(), baseVersion: opened } }), /Someone else changed this plan/);
  const afterNote = (await h.getState({ context: ctx })).planVersion;
  const flipped = noted;
  flipped.costs = [...flipped.costs].reverse();
  await h.savePlan({ context: ctx, payload: { plan: flipped } });
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: noted, baseVersion: afterNote } }), /Someone else changed this plan/);
});

test('a note-only change is not reported as matching the last receipt', async () => {
  const { h } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: simplePlan() } });
  await h.saveReceipt({ context: ctx, payload: {} });
  let out = await h.run({ context: ctx, payload: {} });
  assert.equal(out.comparison.current, true);
  const noted = simplePlan();
  noted.funds[0].note = 'Rule source: grant letter, section 4';
  await h.savePlan({ context: ctx, payload: { plan: noted } });
  out = await h.run({ context: ctx, payload: {} });
  assert.equal(out.comparison.current, false);
  assert.equal(out.comparison.calculationMatches, true);
  assert.equal(out.comparison.diff.funds.length, 1);
  const view = await h.issueView({ context: issueCtx('FR-1') });
  assert.equal(view.receipt.current, false);
});

test('an admin without edit rights cannot reorder cost rows together with a note change', async () => {
  const { h, jira, data } = fakes();
  const start = twoCosts();
  await h.savePlan({ context: ctx, payload: { plan: start } });
  const before = JSON.stringify(data.get('plan:10000'));
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: false, ADMINISTER_PROJECTS: true };
  const mixed = twoCosts();
  mixed.funds[0].note = 'Rule source changed';
  mixed.costs.reverse();
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: mixed } }), /permission to edit work items/);
  assert.equal(JSON.stringify(data.get('plan:10000')), before);
  const noteOnly = twoCosts();
  noteOnly.funds[0].note = 'Rule source changed';
  await h.savePlan({ context: ctx, payload: { plan: noteOnly } });
  assert.equal(data.get('plan:10000').funds[0].note, 'Rule source changed');
});

test('an editor without admin rights cannot reorder funding pots together with a cost change', async () => {
  const { h, jira } = fakes();
  const p = twoCosts();
  p.funds.push({ id: 'f2', name: 'Other grant', categories: ['Staff'], start: '2027-01-01', end: '2027-12-31', available: '500' });
  await h.savePlan({ context: ctx, payload: { plan: p } });
  jira.perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: false };
  const mixed = structuredClone(p);
  mixed.funds.reverse();
  mixed.costs[0].amount = '1300';
  await assert.rejects(h.savePlan({ context: ctx, payload: { plan: mixed } }), /Only a project administrator/);
});

test('two requests that find the same abandoned follow-up claim make one work item', async () => {
  const { h, created, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: shortPlan() } });
  const out = await h.run({ context: ctx, payload: {} });
  const repairKey = out.repairs.find((r) => r.kind === 'cost date').key;
  const { createHash } = await import('node:crypto');
  const memoKey = `${repairKey}|${out.fingerprint}`;
  const claimKey = `fuclaim:10000:${createHash('sha256').update(memoKey).digest('hex').slice(0, 24)}`;
  data.set(claimKey, { claim: 'abandoned', claimedAt: '2026-11-01T00:00:00.000Z' });
  const results = await Promise.allSettled([
    h.createFollowUp({ context: ctx, payload: { repairKey } }),
    h.createFollowUp({ context: ctx, payload: { repairKey } }),
  ]);
  assert.equal(created.length, 1);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
});

test('a takeover that stopped after writing its record can be recovered once that record is stale', async () => {
  const { h, created, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: shortPlan() } });
  const out = await h.run({ context: ctx, payload: {} });
  const repairKey = out.repairs.find((r) => r.kind === 'cost date').key;
  const { createHash } = await import('node:crypto');
  const memoKey = `${repairKey}|${out.fingerprint}`;
  const claimKey = `fuclaim:10000:${createHash('sha256').update(memoKey).digest('hex').slice(0, 24)}`;
  data.set(claimKey, { claim: 'abandoned', claimedAt: '2026-11-01T00:00:00.000Z' });
  // A recovery wrote its takeover record and then stopped.
  data.set(`${claimKey}:take:abandoned`, { claim: 'stopped', claimedAt: '2026-11-01T00:05:00.000Z' });
  const made = await h.createFollowUp({ context: ctx, payload: { repairKey } });
  assert.ok(made.key);
  assert.equal(created.length, 1);
  const again = await h.createFollowUp({ context: ctx, payload: { repairKey } });
  assert.equal(again.reused, true);
  assert.equal(created.length, 1);
});

test('a takeover record that is still fresh keeps other requests waiting', async () => {
  const { h, created, data } = fakes({ issues: { 'FR-1': issue('FR-1') } });
  await h.savePlan({ context: ctx, payload: { plan: shortPlan() } });
  const out = await h.run({ context: ctx, payload: {} });
  const repairKey = out.repairs.find((r) => r.kind === 'cost date').key;
  const { createHash } = await import('node:crypto');
  const memoKey = `${repairKey}|${out.fingerprint}`;
  const claimKey = `fuclaim:10000:${createHash('sha256').update(memoKey).digest('hex').slice(0, 24)}`;
  data.set(claimKey, { claim: 'abandoned', claimedAt: '2026-11-01T00:00:00.000Z' });
  data.set(`${claimKey}:take:abandoned`, { claim: 'running', claimedAt: '2099-01-01T00:00:00.000Z' });
  await assert.rejects(h.createFollowUp({ context: ctx, payload: { repairKey } }), /already being made/);
  assert.equal(created.length, 0);
});
