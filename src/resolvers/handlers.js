// The app's backend logic, written against two small interfaces so it can be tested offline:
//   store: { get(key), set(key, value) }               (Forge KVS in production)
//   jira:  { permissions(projectKey), getIssues(keys), (Jira REST as the signed in user)
//            findExampleIssues(projectKey), createExampleIssue(projectKey, summary) }
import {
  CATEGORIES,
  MAX_COSTS,
  MAX_FUNDS,
  allocate,
  costOptions,
  diffPlans,
  examplePlan,
  EXAMPLE_ISSUES,
  formatCents,
  normalizePlan,
  repairOptions,
  resultDelta,
  verifyAllocation,
} from '../engine/index.js';
import { fingerprint } from '../engine/fingerprint.js';

export const MAX_RECEIPTS = 10;

export class UserError extends Error {
  constructor(message, details) {
    super(message);
    this.userError = true;
    this.details = details;
  }
}

const planKey = (projectId) => `plan:${projectId}`;
const receiptsKey = (projectId) => `receipts:${projectId}`;

function projectFrom(context) {
  const p = context?.extension?.project;
  if (!p?.id || !p?.key) throw new UserError('Open FundRoute from a Jira project.');
  return { id: String(p.id), key: String(p.key) };
}

async function requirePermission(jira, projectKey, permission, message) {
  const perms = await jira.permissions(projectKey);
  if (!perms.BROWSE_PROJECTS) throw new UserError('You do not have access to this project.');
  if (permission && !perms[permission]) throw new UserError(message);
  return perms;
}

function emptyPlan() {
  return { costs: [], funds: [] };
}

function summary(result) {
  return {
    status: result.status,
    demandCents: result.demandCents,
    availableCents: result.availableCents,
    allocatedCents: result.allocatedCents,
    shortfallCents: result.shortfallCents,
  };
}

// Checks every linked work item as the signed in user. If any is missing or in another
// project, the inputs are incomplete and no allocation is returned: silently dropping a
// cost could make a short plan look funded.
async function linkedIssues(jira, projectKey, plan) {
  const keys = [...new Set(plan.costs.map((c) => c.issueKey).filter(Boolean))];
  if (!keys.length) return { issues: {}, problems: [] };
  const found = await jira.getIssues(keys);
  const problems = [];
  for (const k of keys) {
    const i = found[k];
    if (!i) problems.push({ issueKey: k, text: `${k} cannot be found, or you do not have permission to see it.` });
    else if (i.projectKey !== projectKey) problems.push({ issueKey: k, text: `${k} belongs to project ${i.projectKey}, not ${projectKey}.` });
  }
  return { issues: found, problems };
}

async function compute(jira, projectKey, plan, receipts) {
  const { plan: clean, errors } = normalizePlan(plan);
  if (errors.length) return { state: 'invalid', errors, plan: clean };
  const { issues, problems } = await linkedIssues(jira, projectKey, clean);
  if (problems.length) return { state: 'incomplete', problems, plan: clean, issues };
  if (!clean.costs.length || !clean.funds.length) {
    return { state: 'empty', plan: clean, issues, message: 'Add at least one cost line and one funding pot.' };
  }
  const result = allocate(clean);
  const verification = verifyAllocation(clean, result);
  const fp = fingerprint(clean);
  const latest = receipts[0];
  const comparison = latest
    ? {
        receiptId: latest.id,
        savedAt: latest.savedAt,
        current: latest.fingerprint === fp,
        diff: diffPlans(latest.plan, clean),
        delta: resultDelta(latest.summary, summary(result)),
      }
    : null;
  return {
    state: 'ok',
    plan: clean,
    issues,
    fingerprint: fp,
    result,
    verification,
    repairs: repairOptions(clean, result),
    options: Object.fromEntries(clean.costs.map((c) => [c.id, costOptions(clean, result, c.id)])),
    comparison,
  };
}

export function makeHandlers({ store, jira, now = () => new Date().toISOString() }) {
  async function readPlan(projectId) {
    return (await store.get(planKey(projectId))) || emptyPlan();
  }
  async function readReceipts(projectId) {
    return (await store.get(receiptsKey(projectId))) || [];
  }

  return {
    async getState({ context }) {
      const project = projectFrom(context);
      const perms = await requirePermission(jira, project.key);
      const plan = await readPlan(project.id);
      const receipts = await readReceipts(project.id);
      return {
        project,
        plan,
        categories: CATEGORIES,
        limits: { costs: MAX_COSTS, funds: MAX_FUNDS },
        canEditCosts: Boolean(perms.EDIT_ISSUES),
        canEditFunds: Boolean(perms.ADMINISTER_PROJECTS),
        receipts: receipts.map((r) => ({ id: r.id, savedAt: r.savedAt, savedBy: r.savedBy, fingerprint: r.fingerprint, summary: r.summary })),
      };
    },

    // Saves the working plan. Changing funding rules needs project admin; changing cost lines
    // needs permission to edit work items.
    async savePlan({ payload, context }) {
      const project = projectFrom(context);
      const perms = await requirePermission(jira, project.key);
      const { plan, errors } = normalizePlan(payload?.plan);
      if (errors.length) throw new UserError('Fix the highlighted fields before saving.', errors);
      const before = await readPlan(project.id);
      const d = diffPlans(normalizePlan(before).plan, plan);
      if (d.funds.length && !perms.ADMINISTER_PROJECTS) throw new UserError('Only a project administrator can change funding pots.');
      if (d.costs.length && !perms.EDIT_ISSUES) throw new UserError('You need permission to edit work items to change cost lines.');
      await store.set(planKey(project.id), plan);
      return { plan, changed: d.changed };
    },

    // Runs the allocation on the plan sent from the page (a draft) without saving anything.
    async run({ payload, context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const plan = payload?.plan || (await readPlan(project.id));
      return compute(jira, project.key, plan, await readReceipts(project.id));
    },

    // Records a dated receipt of the saved plan and its result.
    async saveReceipt({ context, payload }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key, 'EDIT_ISSUES', 'You need permission to edit work items to save a receipt.');
      const receipts = await readReceipts(project.id);
      const out = await compute(jira, project.key, await readPlan(project.id), receipts);
      if (out.state !== 'ok') throw new UserError('The saved plan cannot be run yet. Fix the inputs first.', out.errors || out.problems);
      const receipt = {
        id: `r${Date.parse(now())}`,
        savedAt: now(),
        savedBy: context.accountId || null,
        note: String(payload?.note ?? '').trim().slice(0, 200),
        fingerprint: out.fingerprint,
        plan: out.plan,
        summary: summary(out.result),
        allocations: out.result.allocations,
        verified: out.verification.ok,
        issues: Object.fromEntries(Object.entries(out.issues).map(([k, i]) => [k, { summary: i.summary, status: i.status }])),
      };
      await store.set(receiptsKey(project.id), [receipt, ...receipts].slice(0, MAX_RECEIPTS));
      return { receipt: { id: receipt.id, savedAt: receipt.savedAt, fingerprint: receipt.fingerprint, summary: receipt.summary } };
    },

    async getReceipt({ context, payload }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const r = (await readReceipts(project.id)).find((x) => x.id === payload?.id);
      if (!r) throw new UserError('That receipt no longer exists.');
      return r;
    },

    // Creates labelled example work items (or reuses ones made earlier) and an example plan.
    async loadExample({ context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key, 'ADMINISTER_PROJECTS', 'Only a project administrator can load the example.');
      const existing = await jira.findExampleIssues(project.key);
      const keys = {};
      let created = 0;
      for (const it of EXAMPLE_ISSUES) {
        const hit = existing.find((e) => e.summary === it.summary);
        if (hit) keys[it.ref] = hit.key;
        else {
          keys[it.ref] = await jira.createExampleIssue(project.key, it.summary);
          created++;
        }
      }
      const { plan } = normalizePlan(examplePlan((ref) => keys[ref]));
      await store.set(planKey(project.id), plan);
      return { plan, created, reused: EXAMPLE_ISSUES.length - created };
    },

    // For the work item panel: the cost lines on this work item and how the latest receipt pays them.
    async issueView({ context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const issueKey = context?.extension?.issue?.key;
      if (!issueKey) throw new UserError('Open this panel from a work item.');
      const plan = normalizePlan(await readPlan(project.id)).plan;
      const receipts = await readReceipts(project.id);
      const lines = plan.costs.filter((c) => c.issueKey === issueKey);
      const latest = receipts[0];
      const current = latest ? latest.fingerprint === fingerprint(plan) : false;
      const fundName = (id, from) => from.funds.find((f) => f.id === id)?.name || id;
      return {
        issueKey,
        lines: lines.map((c) => ({ id: c.id, label: c.label, category: c.category, date: c.date, amount: formatCents(c.amountCents) })),
        receipt: latest
          ? {
              savedAt: latest.savedAt,
              current,
              status: latest.summary.status,
              lines: latest.plan.costs
                .filter((c) => c.issueKey === issueKey)
                .map((c) => {
                  const paid = latest.allocations.filter((a) => a.costId === c.id);
                  const covered = paid.reduce((s, a) => s + a.cents, 0);
                  return {
                    label: c.label,
                    amount: formatCents(c.amountCents),
                    short: c.amountCents - covered > 0 ? formatCents(c.amountCents - covered) : null,
                    paidBy: paid.map((a) => `${fundName(a.fundId, latest.plan)}: ${formatCents(a.cents)}`),
                  };
                }),
            }
          : null,
      };
    },
  };
}

// Wraps a handler so user mistakes come back as a message instead of a stack trace.
export function safe(fn) {
  return async (req) => {
    try {
      return { ok: true, data: await fn(req) };
    } catch (e) {
      if (e.userError) return { ok: false, error: e.message, details: e.details || null };
      console.error('FundRoute error', e?.message);
      return { ok: false, error: 'Something went wrong. Try again, and check the app logs if it keeps happening.' };
    }
  };
}
