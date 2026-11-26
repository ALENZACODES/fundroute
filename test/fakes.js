import { makeHandlers } from '../src/resolvers/handlers.js';

// In memory storage and a fake Jira that behaves like the REST calls the app makes.
export const ALL = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: true, CREATE_ISSUES: true };

export function fakes({ perms = ALL, issues = {} } = {}) {
  const data = new Map();
  const store = { get: async (k) => structuredClone(data.get(k)), set: async (k, v) => void data.set(k, structuredClone(v)) };
  const created = [];
  const jira = {
    perms,
    issues,
    async permissions() {
      return this.perms;
    },
    async getIssues(keys) {
      return Object.fromEntries(keys.filter((k) => this.issues[k]).map((k) => [k, this.issues[k]]));
    },
    async findExampleIssues() {
      return Object.values(this.issues).filter((i) => i.example).map((i) => ({ key: i.key, summary: i.summary }));
    },
    async createExampleIssue(projectKey, summary) {
      const key = `${projectKey}-${Object.keys(this.issues).length + 1}`;
      this.issues[key] = { key, summary, status: 'To Do', projectKey, example: true };
      created.push(key);
      return key;
    },
  };
  let clock = Date.parse('2026-11-26T22:00:00Z');
  const h = makeHandlers({ store, jira, now: () => new Date((clock += 60_000)).toISOString() });
  return { h, store, jira, data, created };
}
