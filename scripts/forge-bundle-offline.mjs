// Bundles the app with the Forge CLI's own bundlers (UI Kit frontends and the Node backend)
// without logging in or deploying. Usage: node scripts/forge-bundle-offline.mjs
import { execSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = execSync('npm root -g').toString().trim();
const forge = (p) => pathToFileURL(path.join(root, '@forge/cli/node_modules/@forge', p)).href;
const bundler = await import(forge('bundler/out/index.js'));
const shared = await import(forge('cli-shared/out/index.js'));

const logger = { info: () => {}, debug: () => {}, warn: console.warn, error: console.error, trace: () => {} };
const reader = new shared.FileSystemReader();
const config = new shared.ConfigFile(reader, new shared.FileSystemWriter());
const resources = await config.getResources(['nativeUI']);

const ui = new bundler.NativeUIBundler(logger);
const out = await ui.bundleResources(resources);
for (const r of out.nativeUiBundlesDetails) console.log(`UI Kit bundle ok: ${r.key} -> ${path.relative(process.cwd(), r.path) || r.path}`);

// The real runtime wrapper is fetched at deploy time; a stub is enough to check the app code bundles.
const stub = async () => ({ script: '// stub', version: 'offline-check' });
const wrapper = { getNodeRuntimeWrapper: stub, getNodeRuntimeLoader: stub };
const node = bundler.getNodeBundler(logger, wrapper, config);
const entryPoints = bundler.getEntryPoints(await config.getAppHandlers());
const res = await node.bundle({ appDirectory: process.cwd(), entryPoints });
const fs = await import('node:fs');
const files = fs.readdirSync(res.outputDir);
console.log(`Backend bundle ok: ${files.join(', ')}`);
const mod = await import(pathToFileURL(path.join(res.outputDir, files.find((f) => /^index\.(c?js|mjs)$/.test(f)) || files[0])).href).catch((e) => ({ loadError: e.message }));
if (mod.loadError) console.log(`(backend bundle not loadable outside Forge: ${mod.loadError.split('\n')[0]})`);
else {
  const h = mod.handler ?? mod.default?.handler ?? mod['module.exports']?.handler;
  console.log(`Backend handler export: ${typeof h}`);
  if (typeof h !== 'function') process.exitCode = 1;
}

// Remove the temporary bundles.
for (const dir of [...out.nativeUiBundlesDetails.map((r) => r.path), res.outputDir]) fs.rmSync(dir, { recursive: true, force: true });
