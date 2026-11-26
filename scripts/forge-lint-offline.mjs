// Runs the Forge CLI's own client side linter without logging in, using the CLI installed with
// `npm install -g @forge/cli`. Usage: node scripts/forge-lint-offline.mjs
import { execSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = execSync('npm root -g').toString().trim();
const bundler = path.join(root, '@forge/cli/node_modules/@forge/bundler/out/lint.js');
const { runLinter } = await import(pathToFileURL(bundler).href);
const stub = { getDeprecatedRuntimes: async () => [], checkGate: async () => false, getConfig: async () => ({}) };
const lines = [];
await runLinter(stub, { info: (s) => { lines.push(s); console.log(s); }, warn: console.log, error: console.log, debug: () => {} });
const text = lines.join('\n');
if (/error/i.test(text.replace(/0 errors?/gi, '')) || /lint failed/i.test(text)) process.exit(1);
