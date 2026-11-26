import { makeHandlers } from '../src/resolvers/handlers.js';

// In memory storage and a fake Jira that behaves like the REST calls the app makes.
export const ALL = { BROWSE_PROJECTS: true, EDIT_ISSUES: true, ADMINISTER_PROJECTS: true, CREATE_ISSUES: true };

export function fakes({ perms = ALL, issues = {} } = {}) {
  const data = new Map();
  const store = { get: async (k) => structuredClone(data.get(k)), set: async (k, v) => void data.set(k, structuredClone(v)), delete: async (k) => void data.delete(k) };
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
    // Jira's search can lag behind a create. Set searchLags to see that.
    searchLags: false,
    async findExampleIssues() {
      if (this.searchLags) return [];
      return Object.values(this.issues).filter((i) => i.example).map((i) => ({ key: i.key, summary: i.summary }));
    },
    async createWorkItems(projectKey, items) {
      if (this.createError) throw this.createError;
      return items.map((it) => {
        const key = `${projectKey}-${Object.keys(this.issues).length + 1}`;
        this.issues[key] = { key, summary: it.summary, text: it.text, status: 'To Do', projectKey, example: it.label === 'fundroute-example' };
        created.push(key);
        return key;
      });
    },
  };
  let clock = Date.parse('2026-11-26T22:00:00Z');
  const h = makeHandlers({ store, jira, now: () => new Date((clock += 60_000)).toISOString() });
  return { h, store, jira, data, created };
}
