// Jira REST calls, always made as the signed in user, so FundRoute never shows a work item the
// person could not open themselves.
import { asUser, route } from '@forge/api';
import { EXAMPLE_LABEL } from '../engine/sample.js';
import { UserError } from './errors.js';

async function json(res, what) {
  if (!res.ok) throw new Error(`${what} failed with status ${res.status}`);
  return res.json();
}

export const jira = {
  async permissions(projectKey) {
    const res = await asUser()
      .requestJira(route`/rest/api/3/mypermissions?projectKey=${projectKey}&permissions=BROWSE_PROJECTS,EDIT_ISSUES,ADMINISTER_PROJECTS,CREATE_ISSUES`);
    const body = await json(res, 'Permission check');
    return Object.fromEntries(Object.entries(body.permissions || {}).map(([k, v]) => [k, Boolean(v.havePermission)]));
  },

  async getIssues(keys) {
    const out = {};
    await Promise.all(
      keys.map(async (key) => {
        const res = await asUser().requestJira(route`/rest/api/3/issue/${key}?fields=summary,status,assignee,project,duedate`);
        if (res.status === 404 || res.status === 403) return;
        const i = await json(res, `Reading ${key}`);
        out[key] = {
          key: i.key,
          summary: i.fields?.summary || '',
          status: i.fields?.status?.name || '',
          assignee: i.fields?.assignee?.displayName || null,
          projectKey: i.fields?.project?.key || '',
          dueDate: i.fields?.duedate || null,
        };
      }),
    );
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
  // once. If Jira refuses the label because the project's create screen has no labels field, the item is
  // created again without it. Any other refusal is passed on in Jira's own words.
  async createWorkItems(projectKey, items) {
    const project = await json(await asUser().requestJira(route`/rest/api/3/project/${projectKey}`), 'Reading the project');
    const type = (project.issueTypes || []).find((t) => !t.subtask && t.name === 'Task') || (project.issueTypes || []).find((t) => !t.subtask);
    if (!type) throw new UserError('This project has no ordinary work item type to create items with.');
    const keys = [];
    for (const item of items) {
      const create = (withLabel) => asUser().requestJira(route`/rest/api/3/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          fields: {
            project: { key: projectKey },
            issuetype: { id: type.id },
            summary: item.summary,
            ...(withLabel && item.label ? { labels: [item.label] } : {}),
            description: {
              type: 'doc',
              version: 1,
              content: [{ type: 'paragraph', content: [{ type: 'text', text: item.text }] }],
            },
          },
        }),
      });
      let res = await create(true);
      if (res.status === 400 && item.label) {
        const body = await res.json().catch(() => ({}));
        if (body?.errors?.labels) res = await create(false);
        else throw new UserError(jiraMessage(body, 'Jira did not accept the new work item.'));
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new UserError(jiraMessage(body, `Jira did not create the work item (status ${res.status}).`));
      }
      keys.push((await res.json()).key);
    }
    return keys;
  },
};

function jiraMessage(body, fallback) {
  const parts = [...(body?.errorMessages || []), ...Object.values(body?.errors || {})].filter(Boolean);
  return parts.length ? `Jira said: ${parts.join(' ')}` : fallback;
}
