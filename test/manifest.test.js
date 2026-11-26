import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = fs.readFileSync(path.join(root, 'manifest.yml'), 'utf8');

function forgeCli() {
  try {
    const dir = path.join(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), '@forge', 'cli');
    return fs.existsSync(dir) ? dir : null;
  } catch {
    return null;
  }
}
const cli = forgeCli();

test('manifest declares the two Jira modules, one resolver and only the scopes the code needs', () => {
  assert.match(manifest, /jira:projectPage:/);
  assert.match(manifest, /jira:issuePanel:/);
  assert.match(manifest, /handler: index\.handler/);
  const scopes = [...manifest.matchAll(/^\s+- ((?:read|write|storage):[a-z:-]+)$/gm)].map((m) => m[1]).sort();
  assert.deepEqual(scopes, ['read:jira-work', 'storage:app', 'write:jira-work']);
});

test('no licensing and no network calls outside Jira', () => {
  assert.doesNotMatch(manifest, /licensing|external:/i);
  const src = fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter((f) => /\.(js|jsx)$/.test(f));
  for (const f of src) {
    const code = fs.readFileSync(path.join(root, 'src', f), 'utf8');
    assert.doesNotMatch(code, /\bfetch\(/, f);
  }
});

test('every resource path in the manifest exists', () => {
  for (const [, p] of manifest.matchAll(/path: (\S+)/g)) assert.ok(fs.existsSync(path.join(root, p)), p);
});

test('the Forge manifest validator accepts the manifest', { skip: !cli && 'Forge CLI not installed' }, async () => {
  const require = createRequire(path.join(cli, 'package.json'));
  const { validate } = require('@forge/manifest');
  const cwd = process.cwd();
  process.chdir(root);
  try {
    const r = await validate(false, 'manifest.yml');
    assert.deepEqual((r.errors || []).map((e) => e.message), []);
    assert.equal(r.success, true);
  } finally {
    process.chdir(cwd);
  }
});

test('the Forge linter finds no problems', { skip: !cli && 'Forge CLI not installed' }, () => {
  const out = execSync('node scripts/forge-lint-offline.mjs', { cwd: root }).toString();
  assert.match(out, /No issues found/);
});
