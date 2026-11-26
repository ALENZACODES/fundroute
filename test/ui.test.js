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
  const f = fakes(setup);
  globalThis.__forgeInvoke = (name, payload) => safe(f.h[name])({ payload, context });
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

test('every stand in component exists in the real @forge/react', async () => {
  const mock = await import('./mocks/forge-react.js');
  const real = fs.readFileSync(path.join(here, '..', 'node_modules', '@forge', 'react', 'out', 'components', 'ui-kit-components.d.ts'), 'utf8')
    + fs.readFileSync(path.join(here, '..', 'node_modules', '@forge', 'react', 'out', 'components', 'index.d.ts'), 'utf8')
    + fs.readFileSync(path.join(here, '..', 'node_modules', '@forge', 'react', 'out', 'index.d.ts'), 'utf8');
  const missing = Object.keys(mock).filter((n) => n !== 'default' && !new RegExp(`\\b${n}\\b`).test(real));
  assert.deepEqual(missing, []);
});
