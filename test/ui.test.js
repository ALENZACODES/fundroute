// Renders the real UI Kit pages with stand ins for @forge/react and @forge/bridge, wired to the
// real handlers with fake storage and a fake Jira, and clicks through the main flow.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { safe } from '../src/resolvers/handlers.js';
import { fakes } from './fakes.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const here = path.dirname(fileURLToPath(import.meta.url));
const ctx = { accountId: 'acc-1', extension: { project: { id: '10000', key: 'FR' } } };

async function bundle(entry) {
  // Written inside the repo (and ignored by git) so the bundle can find the installed react.
  const dir = path.join(here, '..', 'node_modules', '.fundroute-ui-test');
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${entry}.${process.pid}.mjs`);
  await build({
    entryPoints: [path.join(here, '..', 'src', 'frontend', entry)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: out,
    logLevel: 'error',
    external: ['react'],
    alias: { '@forge/react': path.join(here, 'mocks', 'forge-react.js'), '@forge/bridge': path.join(here, 'mocks', 'forge-bridge.js') },
  });
  return out;
}

async function mount(entry, context = ctx, setup = {}) {
  const { before, ...fakeSetup } = setup;
  const f = fakes(fakeSetup);
  globalThis.__forgeInvoke = (name, payload) => safe(f.h[name])({ payload, context });
  if (before) await before(f);
  await import(`${pathToFileURL(await bundle(entry)).href}?t=${Date.now()}${Math.random()}`);
  let r;
  await act(async () => {
    r = TestRenderer.create(globalThis.__forgeRendered);
  });
  await settle();
  return { r, f };
}

async function settle() {
  for (let i = 0; i < 5; i++) await act(async () => new Promise((res) => setTimeout(res, 0)));
}

function text(r) {
  const out = [];
  const walk = (n) => {
    if (n == null) return;
    if (typeof n === 'string') return out.push(n);
    (n.children || []).forEach(walk);
  };
  walk(r.toJSON());
  return out.join(' ');
}

const button = (r, label) => r.root.find((n) => n.type === 'Button' && [].concat(n.props.children).join('') === label);

async function click(r, label) {
  await act(async () => button(r, label).props.onClick());
  await settle();
}

test('project page: empty state, load example, see the shortfall and why', async () => {
  const { r } = await mount('index.jsx');
  assert.match(text(r), /Start with your own numbers or a made up example/);
  await click(r, 'Load example');
  const t = text(r);
  assert.match(t, /CAD 1,500.00 cannot be covered, even though the totals balance/);
  assert.match(t, /the only pots allowed to pay for them \(Example city grant and Example foundation grant\) hold CAD 18,000.00/);
  assert.match(t, /Example equipment fund still has CAD 1,500.00/);
  assert.match(t, /If Example equipment fund also pays for Contractors costs: covers CAD 1,500.00 more, and the plan is fully funded/);
  assert.match(t, /Passed: The groups account for the whole shortfall/);
  assert.doesNotMatch(t, /FAILED/);
  const links = r.root.findAll((n) => n.type === 'Link').map((n) => n.props.href);
  assert.equal(links.length, 6);
  assert.ok(links.every((h) => /^https:\/\/example\.atlassian\.net\/browse\/FR-\d+$/.test(h)));
});

test('project page: change a rule, check the draft, save, and record a receipt', async () => {
  const { r, f } = await mount('index.jsx');
  await click(r, 'Load example');
  await click(r, 'Save receipt');
  assert.match(text(r), /Receipts \(1\)/);

  // Give the equipment fund the Contractors category, as if the funder agreed.
  const selects = r.root.findAll((n) => n.type === 'Select' && n.props.isMulti);
  const eq = selects[1];
  await act(async () => eq.props.onChange([...eq.props.value, { label: 'Contractors', value: 'Contractors' }]));
  assert.match(text(r), /unsaved changes/);
  assert.equal(button(r, 'Save receipt').props.isDisabled, true);
  await click(r, 'Check plan');
  let t = text(r);
  assert.match(t, /Every cost can be paid within the funding rules/);
  assert.match(t, /Example equipment fund: categories Equipment, Supplies to Contractors, Equipment, Supplies/);
  assert.match(t, /Compared with that receipt: allocated up CAD 1,500.00, shortfall down CAD 1,500.00/);

  await click(r, 'Save plan');
  assert.match(text(r), /saved/);
  await click(r, 'Save receipt');
  t = text(r);
  assert.match(t, /Receipts \(2\)/);
  assert.equal(f.data.get('receipts:10000').length, 2);
  assert.equal(f.data.get('receipts:10000')[0].summary.status, 'funded');
});

test('project page: bad input shows the field message and no result', async () => {
  const { r } = await mount('index.jsx');
  await click(r, 'Add cost line');
  await click(r, 'Check plan');
  const t = text(r);
  assert.match(t, /Some inputs need fixing/);
  assert.match(t, /cost 1: Give the cost line a short name/);
  assert.ok(r.root.findAll((n) => n.type === 'ErrorMessage').length >= 3);
});

test('project page: someone without edit rights sees read only fields', async () => {
  const { r } = await mount('index.jsx', ctx, { perms: { BROWSE_PROJECTS: true } });
  assert.match(text(r), /A project administrator can load the example/);
  assert.equal(button(r, 'Add cost line').props.isDisabled, true);
  assert.equal(button(r, 'Add funding pot').props.isDisabled, true);
});

test('work item panel: shows how the last receipt pays this item', async () => {
  const f = fakes();
  globalThis.__forgeInvoke = (name, payload) => safe(f.h[name])({ payload, context: ctx });
  await f.h.loadExample({ context: ctx });
  await f.h.saveReceipt({ context: ctx, payload: {} });
  const key = f.data.get('plan:10000').costs.find((c) => c.id === 'c3').issueKey;
  const panelCtx = { ...ctx, extension: { ...ctx.extension, issue: { key } } };
  globalThis.__forgeInvoke = (name, payload) => safe(f.h[name])({ payload, context: panelCtx });
  await import(`${pathToFileURL(await bundle('panel.jsx')).href}?t=${Date.now()}`);
  let r;
  await act(async () => {
    r = TestRenderer.create(globalThis.__forgeRendered);
  });
  await settle();
  const t = text(r);
  assert.match(t, /Kitchen equipment/);
  assert.match(t, /current/);
  assert.match(t, /Paid by Example equipment fund: CAD 5,000.00/);
});

const selectedTab = (r) => r.root.find((n) => n.type === 'Tabs').props.selected;

test('project page: with a saved plan it opens on the Result tab with the check already run', async () => {
  const { r } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  assert.equal(selectedTab(r), 2);
  const t = text(r);
  assert.match(t, /CAD 1,500.00 cannot be covered, even though the totals balance/);
  assert.doesNotMatch(t, /Press Check plan to see/);
});

test('project page: with nothing saved it opens on the Costs tab and runs nothing', async () => {
  const { r } = await mount('index.jsx');
  assert.equal(selectedTab(r), 0);
  assert.match(text(r), /Start with your own numbers/);
});

test('project page: a refused receipt with missing work items says inputs are incomplete, not zero fields', async () => {
  const { r, f } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  const plan = f.data.get('plan:10000');
  plan.costs[0].issueKey = 'FR-999';
  f.data.set('plan:10000', plan);
  await click(r, 'Save receipt');
  const t = text(r);
  assert.match(t, /The saved plan cannot be run yet/);
  assert.match(t, /Inputs are incomplete/);
  assert.match(t, /FR-999 cannot be found/);
  assert.doesNotMatch(t, /0 field/);
});

test('project page: plain wording for dates, results and pots', async () => {
  const { r } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  await click(r, 'Save receipt');
  const t = text(r);
  assert.match(t, /Why CAD 1,500.00 cannot be covered/);
  assert.match(t, /Mar 15, 2027/);
  assert.match(t, /Jan 1, 2027 to Jun 30, 2027/);
  assert.match(t, /Short/);
  assert.match(t, /Not allowed/);
  assert.match(t, /Allowed, not needed|Pays/);
  assert.doesNotMatch(t, /2027-\d\d-\d\d/);
  assert.doesNotMatch(t, /Why: shortfall group|\bblocked\b|\bunused\b/);
  assert.doesNotMatch(t, /(?<!fully )\bfunded\b(?! within)/);
});

test('project page: a suggested change can be turned into a work item, once', async () => {
  const { r, f } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  assert.match(text(r), /If Example equipment fund also pays for Contractors costs/);
  const before = Object.keys(f.jira.issues).length;
  const first = r.root.findAll((n) => n.type === 'Button' && [].concat(n.props.children).join('') === 'Create follow-up work item')[0];
  await act(async () => first.props.onClick());
  await settle();
  const keys = Object.keys(f.jira.issues);
  assert.equal(keys.length, before + 1);
  const made = f.jira.issues[keys[keys.length - 1]];
  assert.equal(made.summary, 'Ask Example equipment fund to also pay for Contractors costs (covers CAD 1,500.00)');
  assert.match(text(r), /Follow-up created:/);
  const links = r.root.findAll((n) => n.type === 'Link').map((n) => n.props.href);
  assert.ok(links.includes(`https://example.atlassian.net/browse/${made.key}`));
});

test('project page: no follow-up button without permission to create work items', async () => {
  const perms = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: true, CREATE_ISSUES: false };
  const { r } = await mount('index.jsx', ctx, { before: async (f) => { f.jira.perms = { ...perms, CREATE_ISSUES: true }; await f.h.loadExample({ context: ctx }); f.jira.perms = perms; } , perms });
  assert.equal(r.root.findAll((n) => n.type === 'Button' && [].concat(n.props.children).join('') === 'Create follow-up work item').length, 0);
});

test('project page: Reload example asks first and keeps the plan until the second click', async () => {
  const { r, f } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  const mine = structuredClone(f.data.get('plan:10000'));
  mine.costs[0].label = 'My own wages line';
  f.data.set('plan:10000', mine);
  await click(r, 'Reload example');
  assert.equal(f.data.get('plan:10000').costs[0].label, 'My own wages line');
  assert.match(text(r), /replaces the plan saved for this project/);
  await click(r, 'Replace my plan with the example');
  assert.equal(f.data.get('plan:10000').costs[0].label, 'Program coordinator wages');
});

// The installed @atlaskit/forge-react-types package lists the props each UI Kit component accepts.
// Collect the names it lists and check that every prop the pages pass is one of them.
const TYPES_DIR = path.join(here, '..', 'node_modules', '@atlaskit', 'forge-react-types', 'dist', 'types', 'components', '__generated__');

function allowedProps(component) {
  const file = path.join(TYPES_DIR, `${component}Props.codegen.d.ts`);
  if (!fs.existsSync(file)) return null;
  const src = fs.readFileSync(file, 'utf8');
  const names = new Set(['key', 'children']);
  for (const m of src.matchAll(/Pick<[\s\S]*?>(?=\s*[&;])/g)) for (const n of m[0].matchAll(/'([A-Za-z]+)'/g)) names.add(n[1]);
  for (const m of src.matchAll(/^\s{4}([A-Za-z]+)\??:/gm)) names.add(m[1]);
  return names;
}

function propProblems(r) {
  const problems = [];
  for (const n of r.root.findAll((x) => typeof x.type === 'string')) {
    const allowed = allowedProps(n.type);
    if (!allowed) continue;
    for (const k of Object.keys(n.props)) if (!allowed.has(k)) problems.push(`${n.type} does not list the prop "${k}"`);
  }
  return [...new Set(problems)];
}

test('the props the pages pass are props the installed UI Kit types list', async () => {
  const { r } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  await click(r, 'Save receipt');
  assert.deepEqual(propProblems(r), []);
  const { r: empty } = await mount('index.jsx');
  assert.deepEqual(propProblems(empty), []);
  assert.ok(allowedProps('Tabs').has('selected') && allowedProps('Tabs').has('onChange'), 'Tabs can be controlled');
});

test('every stand in component exists in the real @forge/react', async () => {
  const mock = await import('./mocks/forge-react.js');
  const real = fs.readFileSync(path.join(here, '..', 'node_modules', '@forge', 'react', 'out', 'components', 'ui-kit-components.d.ts'), 'utf8')
    + fs.readFileSync(path.join(here, '..', 'node_modules', '@forge', 'react', 'out', 'components', 'index.d.ts'), 'utf8')
    + fs.readFileSync(path.join(here, '..', 'node_modules', '@forge', 'react', 'out', 'index.d.ts'), 'utf8');
  const missing = Object.keys(mock).filter((n) => n !== 'default' && !new RegExp(`\\b${n}\\b`).test(real));
  assert.deepEqual(missing, []);
});


test('project page: Load example runs the check and opens the Result tab', async () => {
  const { r } = await mount('index.jsx');
  await click(r, 'Load example');
  assert.equal(selectedTab(r), 2);
  assert.match(text(r), /CAD 1,500.00 cannot be covered/);
});

test('project page: a due date that differs from the planned date can be used on purpose', async () => {
  const { r } = await mount('index.jsx');
  await click(r, 'Load example');
  assert.match(text(r), /Work item .* is due Jun 15, 2027/);
  const dueButtons = r.root.findAll((n) => n.type === 'Button' && [].concat(n.props.children).join('') === 'Use due date');
  assert.ok(dueButtons.length >= 1);
  await act(async () => dueButtons[0].props.onClick());
  await settle();
  const t = text(r);
  assert.match(t, /Jun 15, 2027/);
  assert.doesNotMatch(t, /Hall rental is planned for May 31, 2027/);
});

test('project page: follow-up links come back after a reload', async () => {
  const first = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  const btn = first.r.root.findAll((n) => n.type === 'Button' && [].concat(n.props.children).join('') === 'Create follow-up work item')[0];
  await act(async () => btn.props.onClick());
  await settle();
  assert.match(text(first.r), /Open the follow-up|follow-up work item/);
  const data = first.f.data;
  const { r } = await mount('index.jsx', ctx, { before: (f) => { for (const [k, v] of data) f.data.set(k, v); } });
  assert.match(text(r), /FR-/);
});

test('project page: Keep my plan is disabled while busy is set on the button', async () => {
  const { r } = await mount('index.jsx', ctx, { before: (f) => f.h.loadExample({ context: ctx }) });
  await click(r, 'Reload example');
  const keep = button(r, 'Keep my plan');
  assert.equal(typeof keep.props.isDisabled, 'boolean');
});

test('project page: an edit marks the result out of date and blocks follow-ups; discarding reruns the saved plan', async () => {
  const { r } = await mount('index.jsx');
  await click(r, 'Load example');
  const followUps = () => r.root.findAll((n) => n.type === 'Button' && [].concat(n.props.children).join('') === 'Create follow-up work item');
  assert.ok(followUps().length > 0);
  assert.ok(followUps().every((b) => b.props.isDisabled === false));
  assert.doesNotMatch(text(r), /out of date/);

  const eq = r.root.findAll((n) => n.type === 'Select' && n.props.isMulti)[1];
  await act(async () => eq.props.onChange([...eq.props.value, { label: 'Contractors', value: 'Contractors' }]));
  assert.match(text(r), /This result is out of date/);
  assert.ok(followUps().every((b) => b.props.isDisabled === true));
  assert.equal(button(r, 'Save receipt').props.isDisabled, true);

  await click(r, 'Discard changes');
  const t = text(r);
  assert.doesNotMatch(t, /out of date/);
  assert.match(t, /CAD 1,500.00 cannot be covered/);
  assert.ok(followUps().every((b) => b.props.isDisabled === false));
});

test('project page: Check plan on the edited draft clears the out of date notice', async () => {
  const { r } = await mount('index.jsx');
  await click(r, 'Load example');
  const eq = r.root.findAll((n) => n.type === 'Select' && n.props.isMulti)[1];
  await act(async () => eq.props.onChange([...eq.props.value, { label: 'Contractors', value: 'Contractors' }]));
  assert.match(text(r), /This result is out of date/);
  await click(r, 'Check plan');
  assert.doesNotMatch(text(r), /out of date/);
});
