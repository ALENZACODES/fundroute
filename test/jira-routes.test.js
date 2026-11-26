import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { JIRA_PERMISSIONS, JIRA_SEARCH_PATH } from '../src/resolvers/jira-const.js';

const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/resolvers/jira.js'), 'utf8');

test('Jira search uses the current /search/jql route, not the retired /search one', () => {
  assert.equal(JIRA_SEARCH_PATH, '/rest/api/3/search/jql');
  assert.match(src, /\/rest\/api\/3\/search\/jql/);
  assert.doesNotMatch(src, /route`\/rest\/api\/3\/search`/);
});

test('permission checks request CREATE_ISSUES and read havePermission', () => {
  assert.match(JIRA_PERMISSIONS, /CREATE_ISSUES/);
  assert.match(src, /permissions=\$\{JIRA_PERMISSIONS\}/);
  assert.match(src, /havePermission/);
});
