// Jira REST calls, always made as the signed in user, so FundRoute never shows a work item the
// person could not open themselves.
import { asUser, route } from '@forge/api';
import { EXAMPLE_LABEL } from '../engine/sample.js';
import { UserError } from './errors.js';
import { JIRA_PERMISSIONS } from './jira-const.js';

export { JIRA_PERMISSIONS };
export { JIRA_SEARCH_PATH } from './jira-const.js';

async function json(res, what) {
  if (!res.ok) {
    const err = new Error(`${what} failed with status ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

// One more try after the wait Jira asks for when it answers 429.
async function getWithRetry(path) {
  let res = await asUser().requestJira(path);
  for (let n = 0; n < 2 && res.status === 429; n += 1) {
    const wait = Math.min(Number(res.headers?.get?.('retry-after')) || 1, 3);
    await new Promise((r) => setTimeout(r, wait * 1000));
    res = await asUser().requestJira(path);
  }
  return res;
}

export const jira = {
  async permissions(projectKey) {
    const res = await asUser()
      .requestJira(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=${JIRA_PERMISSIONS}`);
    const body = await json(res, 'Permission check');
    return Object.fromEntries(Object.entries(body.permissions || {}).map(([k, v]) => [k, Boolean(v.havePermission)]));
  },

  async getIssues(keys) {
    const out = {};
    // A few at a time, so a page with many work items does not trip Jira's rate limit.
    for (let i = 0; i < keys.length; i += 5) {
      await Promise.all(
        keys.slice(i, i + 5).map(async (key) => {
          const res = await getWithRetry(route`/rest/api/3/issue/${key}?fields=summary,status,assignee,project,duedate`);
          if (res.status === 404 || res.status === 403) return;
          const x = await json(res, `Reading ${key}`);
          out[key] = {
            key: x.key,
            summary: x.fields?.summary || '',
            status: x.fields?.status?.name || '',
            assignee: x.fields?.assignee?.displayName || null,
            projectKey: x.fields?.project?.key || '',
            dueDate: x.fields?.duedate || null,
          };
        }),
      );
    }
    return out;
  },

  async findExampleIssues(projectKey) {
    const res = await asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ jql: `project = "${projectKey}" AND labels = "${EXAMPLE_LABEL}"`, fields: ['summary'], maxResults: 50 }),
    });
    const body = await json(res, 'Searching for example work items');
    return (body.issues || []).map((i) => ({ key: i.key, summary: i.fields?.summary || '' }));
  },

  // Creates work items of the project's first ordinary type (Task if there is one). The project is read
  // once. If Jira refuses the label or the due date because the project's create screen has no such
  // field, that field is dropped and the item is created again. Any other refusal is passed on in
  // Jira's own words. Keys made before a later failure are returned so the caller can remember them.
  async createWorkItems(projectKey, items) {
    const project = await json(await asUser().requestJira(route`/rest/api/3/project/${projectKey}`), 'Reading the project');
    const type = (project.issueTypes || []).find((t) => !t.subtask && t.hierarchyLevel === 0 && t.name === 'Task') || (project.issueTypes || []).find((t) => !t.subtask && t.hierarchyLevel === 0) || (project.issueTypes || []).find((t) => !t.subtask);
    if (!type) throw new UserError('This project has no ordinary work item type to create items with.');
    const keys = [];
    for (const item of items) {
      try {
        keys.push(await createOne(projectKey, type.id, item));
      } catch (error) {
        return { keys, error };
      }
    }
    return { keys };
  },
};

async function createOne(projectKey, typeId, item) {
  const dropped = new Set();
  for (;;) {
    const fields = {
      project: { key: projectKey },
      issuetype: { id: typeId },
      summary: item.summary,
    };
    if (!dropped.has('description')) {
      fields.description = {
        type: 'doc',
        version: 1,
        content: String(item.text).split('\n').filter(Boolean).map((line) => ({ type: 'paragraph', content: [{ type: 'text', text: line }] })),
      };
    }
    if (item.label && !dropped.has('labels')) fields.labels = [item.label];
    if (item.dueDate && !dropped.has('duedate')) fields.duedate = item.dueDate;
    const res = await asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ fields }),
    });
    if (res.ok) return (await res.json()).key;
    if (res.status === 401) {
      const err = new Error('Creating a work item needs sign in');
      err.status = 401;
      throw err;
    }
    if (res.status === 403) throw new UserError('Jira did not let you create a work item here. Ask a project administrator for the Create work items permission.');
    const body = await res.json().catch(() => ({}));
    if (res.status === 400 && body?.errors?.labels && item.label && !dropped.has('labels')) {
      dropped.add('labels');
      continue;
    }
    if (res.status === 400 && body?.errors?.description && !item.requireDescription && !dropped.has('description')) {
      dropped.add('description');
      continue;
    }
    if (res.status === 400 && body?.errors?.duedate && item.dueDate && !dropped.has('duedate')) {
      dropped.add('duedate');
      continue;
    }
    throw new UserError(jiraMessage(body, `Jira did not create the work item (status ${res.status}).`));
  }
}

function jiraMessage(body, fallback) {
  const parts = [...(body?.errorMessages || []), ...Object.values(body?.errors || {})].filter(Boolean);
  return parts.length ? `Jira said: ${parts.join(' ')}` : fallback;
}
