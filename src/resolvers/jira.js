// Jira REST calls, always made as the signed in user, so FundRoute never shows a work item the
// person could not open themselves.
import { asUser, route } from '@forge/api';
import { EXAMPLE_LABEL } from '../engine/sample.js';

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
        const res = await asUser().requestJira(route`/rest/api/3/issue/${key}?fields=summary,status,assignee,project`);
        if (res.status === 404 || res.status === 403) return;
        const i = await json(res, `Reading ${key}`);
        out[key] = {
          key: i.key,
          summary: i.fields?.summary || '',
          status: i.fields?.status?.name || '',
          assignee: i.fields?.assignee?.displayName || null,
          projectKey: i.fields?.project?.key || '',
        };
      }),
    );
    return out;
  },

  async findExampleIssues(projectKey) {
    const res = await asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ jql: `project = "${projectKey}" AND labels = ${EXAMPLE_LABEL}`, fields: ['summary'], maxResults: 50 }),
    });
    const body = await json(res, 'Searching for example work items');
    return (body.issues || []).map((i) => ({ key: i.key, summary: i.fields?.summary || '' }));
  },

  async createExampleIssue(projectKey, summary) {
    const project = await json(await asUser().requestJira(route`/rest/api/3/project/${projectKey}`), 'Reading the project');
    const type = (project.issueTypes || []).find((t) => !t.subtask && t.name === 'Task') || (project.issueTypes || []).find((t) => !t.subtask);
    if (!type) throw new Error('No work item type available');
    const res = await asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        fields: {
          project: { key: projectKey },
          issuetype: { id: type.id },
          summary,
          labels: [EXAMPLE_LABEL],
          description: {
            type: 'doc',
            version: 1,
            content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Made up example work item created by FundRoute. Safe to delete.' }] }],
          },
        },
      }),
    });
    return (await json(res, 'Creating an example work item')).key;
  },
};
