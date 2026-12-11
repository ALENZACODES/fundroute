// The app's backend logic, written against two small interfaces so it can be tested offline:
//   store: { get(key), set(key, value), delete(key) }  (Forge KVS in production)
//   jira:  { permissions(projectKey), getIssues(keys), (Jira REST as the signed in user)
//            findExampleIssues(projectKey), createWorkItems(projectKey, [{ summary, text, label?, dueDate? }]) }
import {
  CATEGORIES,
  MAX_COSTS,
  MAX_FUNDS,
  allocate,
  costOptions,
  diffPlans,
  examplePlan,
  EXAMPLE_ISSUES,
  EXAMPLE_LABEL,
  formatCents,
  friendlyDate,
  normalizePlan,
  repairOptions,
  resultDelta,
  verifyAllocation,
} from '../engine/index.js';
import { createHash, randomBytes } from 'node:crypto';
import { fingerprint, revision } from '../engine/fingerprint.js';

import { UserError } from './errors.js';

export { UserError };
export const MAX_RECEIPTS = 10;
const MAX_FOLLOW_UPS = 50;

// One storage value per receipt, so a receipt can never push the others past the size limit of a
// single Forge storage value. The list under receiptsKey holds only the short summary of each.
const planKey = (projectId) => `plan:${projectId}`;
const receiptsKey = (projectId) => `receipts:${projectId}`;
const receiptKey = (projectId, id) => `receipt:${projectId}:${id}`;
const exampleKey = (projectId) => `example:${projectId}`;
const followUpsKey = (projectId) => `followups:${projectId}`;
const followUpClaimKey = (projectId, memoKey) => `fuclaim:${projectId}:${createHash('sha256').update(memoKey).digest('hex').slice(0, 24)}`;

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

// Costs whose planned date differs from the due date of the work item they are linked to.
// The planned date stays as typed; the page only points out the difference.
function dateNotes(plan, issues) {
  return plan.costs
    .filter((c) => c.issueKey && issues[c.issueKey]?.dueDate && issues[c.issueKey].dueDate !== c.date)
    .map((c) => ({ costId: c.id, issueKey: c.issueKey, plannedDate: c.date, dueDate: issues[c.issueKey].dueDate }));
}

async function compute(jira, projectKey, plan, latest) {
  const { plan: clean, errors } = normalizePlan(plan);
  if (errors.length) return { state: 'invalid', errors, plan: clean };
  const { issues, problems } = await linkedIssues(jira, projectKey, clean);
  if (problems.length) return { state: 'incomplete', problems, plan: clean, issues };
  if (!clean.costs.length || !clean.funds.length) {
    return { state: 'empty', plan: clean, issues, message: 'Add at least one cost line and one funding pot.' };
  }
  const result = allocate(clean);
  const verification = verifyAllocation(clean, result);
  if (!verification.ok) {
    return { state: 'unverified', plan: clean, issues, verification, message: 'The separate checker did not agree with this allocation, so nothing can be saved or turned into a follow-up. Please report this with the plan.' };
  }
  const fp = fingerprint(clean);
  const comparison = latest
    ? {
        receiptId: latest.id,
        savedAt: latest.savedAt,
        current: latest.fingerprint === fp && revision(normalizePlan(latest.plan).plan) === revision(clean),
        calculationMatches: latest.fingerprint === fp,
        diff: diffPlans(normalizePlan(latest.plan).plan, clean),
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
    dateNotes: dateNotes(clean, issues),
    options: Object.fromEntries(clean.costs.map((c) => [c.id, costOptions(clean, result, c.id)])),
    comparison,
  };
}

const FOLLOW_UP_CLAIM_MS = 30000;

export function makeHandlers({ store, jira, now = () => new Date().toISOString(), newId = () => randomBytes(6).toString('hex') }) {
  // Shared lists use plain writes, so they are written, read back, and merged again if another request
  // replaced them in between. This catches many overlapping writes but is not atomic. The follow-up
  // claim does not use this: it uses the create-if-absent write (store.create).
  async function updateList(key, id, build) {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const current = (await store.get(key)) || [];
      await store.set(key, build(current.filter((r) => r.id !== id)));
      const after = (await store.get(key)) || [];
      if (after.some((r) => r.id === id)) return after;
    }
    throw new UserError('Another change was saving at the same moment. Try again.');
  }
  // Wins the right to take over one old claim with a create-if-absent write. If an earlier request
  // wrote the takeover record and then stopped, that record goes stale after the same 30 seconds, and
  // a later request can take it over in turn with a record of its own. Returns true if this request won.
  async function winTakeover(key, mine, depth = 0) {
    if (await store.create(key, mine)) return true;
    if (depth >= 20) return false;
    const marker = await store.get(key);
    if (!marker) return winTakeover(key, mine, depth + 1);
    if (!marker.claimedAt || Date.parse(now()) - Date.parse(marker.claimedAt) < FOLLOW_UP_CLAIM_MS) return false;
    return winTakeover(`${key}:take:${marker.claim || 'unknown'}`, mine, depth + 1);
  }

  // Only return follow-up links for work items this person can open now.
  async function visibleFollowUps(projectId) {
    const memo = (await store.get(followUpsKey(projectId))) || {};
    const entries = Object.entries(memo);
    if (!entries.length) return {};
    const made = entries.filter(([, v]) => v.key);
    if (!made.length) return {};
    const live = await jira.getIssues([...new Set(made.map(([, v]) => v.key))]);
    return Object.fromEntries(made.filter(([, v]) => live[v.key]));
  }
  async function readPlan(projectId) {
    return (await store.get(planKey(projectId))) || emptyPlan();
  }
  async function readReceipts(projectId) {
    return (await store.get(receiptsKey(projectId))) || [];
  }
  async function readLatestReceipt(projectId) {
    const first = (await readReceipts(projectId))[0];
    return first ? (await store.get(receiptKey(projectId, first.id))) || undefined : undefined;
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
        canCreateItems: Boolean(perms.CREATE_ISSUES),
        planVersion: revision(normalizePlan(plan).plan),
        receipts,
        followUps: await visibleFollowUps(project.id),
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
      const beforeVersion = revision(normalizePlan(before).plan);
      if (!payload?.baseVersion || payload.baseVersion !== beforeVersion) {
        throw new UserError('Someone else changed this plan after you opened it. Reload the page to see their version, then make your change again.');
      }
      const d = diffPlans(normalizePlan(before).plan, plan);
      // A change in the order of a section's rows counts as a change to that section, even when it is
      // combined with other edits. Funding pots, including their order, need project administration;
      // cost lines, including their order, need permission to edit work items.
      const beforeNorm = normalizePlan(before).plan;
      const ids = (rows) => JSON.stringify(rows.map((x) => x.id));
      const fundsMoved = ids(beforeNorm.funds) !== ids(plan.funds);
      const costsMoved = ids(beforeNorm.costs) !== ids(plan.costs);
      const reordered = (fundsMoved || costsMoved) && !d.changed;
      if ((d.funds.length || fundsMoved) && !perms.ADMINISTER_PROJECTS) throw new UserError('Only a project administrator can change funding pots.');
      if ((d.costs.length || costsMoved) && !perms.EDIT_ISSUES) throw new UserError('You need permission to edit work items to change cost lines.');
      await store.set(planKey(project.id), plan);
      return { plan, changed: d.changed || reordered, planVersion: revision(plan) };
    },

    // Runs the allocation on the plan sent from the page (a draft) without saving anything.
    async run({ payload, context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const plan = payload?.plan || (await readPlan(project.id));
      return compute(jira, project.key, plan, await readLatestReceipt(project.id));
    },

    // Records a dated receipt of the saved plan and its result. It keeps no work item titles or other
    // text from Jira, only the plan, the allocation and the totals.
    async saveReceipt({ context, payload }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key, 'EDIT_ISSUES', 'You need permission to edit work items to save a receipt.');
      const out = await compute(jira, project.key, await readPlan(project.id), await readLatestReceipt(project.id));
      if (out.state !== 'ok') throw new UserError('The saved plan cannot be run yet. Fix the inputs first.', out.errors || out.problems);
      if (!payload?.reviewedVersion || payload.reviewedVersion !== out.fingerprint) {
        throw new UserError('A receipt records the saved plan, and the saved plan is not the one you just checked. Save your changes or reload the page, press Check plan, then save the receipt.');
      }
      const receipt = {
        id: `r${Date.parse(now())}-${newId()}`,
        savedAt: now(),
        savedBy: context.accountId || null,
        note: String(payload?.note ?? '').trim().slice(0, 200),
        fingerprint: out.fingerprint,
        plan: out.plan,
        summary: summary(out.result),
        allocations: out.result.allocations,
        verified: out.verification.ok,
      };
      if (fingerprint(normalizePlan(await readPlan(project.id)).plan) !== out.fingerprint) {
        throw new UserError('The saved plan changed while the receipt was being made, so no receipt was saved. Press Check plan, then save the receipt again.');
      }
      await store.set(receiptKey(project.id, receipt.id), receipt);
      const short = { id: receipt.id, savedAt: receipt.savedAt, savedBy: receipt.savedBy, fingerprint: receipt.fingerprint, summary: receipt.summary };
      const before = await readReceipts(project.id);
      const after = await updateList(receiptsKey(project.id), receipt.id, (rest) => [short, ...rest].slice(0, MAX_RECEIPTS));
      for (const old of before.filter((r) => !after.some((k) => k.id === r.id))) await store.delete(receiptKey(project.id, old.id));
      return { receipt: short };
    },

    // Creates labelled example work items (reusing the ones made earlier, which are remembered by key
    // because Jira's search can lag behind a create) and an example plan. Replacing a plan that already
    // has content needs payload.replace, which the page only sends after a second click.
    async loadExample({ context, payload }) {
      const project = projectFrom(context);
      const perms = await requirePermission(jira, project.key, 'ADMINISTER_PROJECTS', 'Only a project administrator can load the example.');
      if (!perms.CREATE_ISSUES) throw new UserError('You need permission to create work items in this project to load the example.');
      const current = await readPlan(project.id);
      if ((current.costs.length || current.funds.length) && !payload?.replace) {
        throw new UserError('Loading the example replaces the plan saved for this project. Confirm to continue. Saved receipts are kept.');
      }
      const remembered = (await store.get(exampleKey(project.id))) || {};
      const live = await jira.getIssues(Object.values(remembered));
      const keys = {};
      for (const [ref, key] of Object.entries(remembered)) {
        if (live[key] && live[key].projectKey === project.key) keys[ref] = key;
      }
      const missing = EXAMPLE_ISSUES.filter((it) => !keys[it.ref]);
      if (missing.length) {
        // The search only avoids duplicates, so a failure other than a sign in problem is not fatal.
        const found = await jira.findExampleIssues(project.key).catch((e) => {
          if (e?.status === 401) throw e;
          return [];
        });
        for (const it of missing) {
          const hit = found.find((e) => e.summary === it.summary);
          if (hit) keys[it.ref] = hit.key;
        }
      }
      const toCreate = EXAMPLE_ISSUES.filter((it) => !keys[it.ref]);
      if (toCreate.length) {
        const { keys: made, error } = await jira.createWorkItems(project.key, toCreate.map((it) => ({
          summary: it.summary,
          text: 'Made up example work item created by FundRoute. Safe to delete.',
          label: EXAMPLE_LABEL,
          dueDate: it.dueDate,
        })));
        toCreate.forEach((it, n) => { if (made[n]) keys[it.ref] = made[n]; });
        await store.set(exampleKey(project.id), keys);
        if (error) throw error;
      } else {
        await store.set(exampleKey(project.id), keys);
      }
      const { plan } = normalizePlan(examplePlan((ref) => keys[ref]));
      await store.set(planKey(project.id), plan);
      return { plan, created: toCreate.length, reused: EXAMPLE_ISSUES.length - toCreate.length };
    },

    // Turns one "what would close the gap" line into a Jira work item for whoever will ask the funder.
    // The text is written by the server from its own check of the plan, not typed on the page, and asking twice for the same
    // line on the same plan returns the work item already made.
    async createFollowUp({ context, payload }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key, 'CREATE_ISSUES', 'You need permission to create work items to make a follow-up.');
      const plan = payload?.plan || (await readPlan(project.id));
      const out = await compute(jira, project.key, plan, await readLatestReceipt(project.id));
      if (out.state !== 'ok') throw new UserError('The plan cannot be checked yet, so there is nothing to follow up.');
      const repair = out.repairs.find((r) => r.key === payload?.repairKey);
      if (!repair) throw new UserError('That suggestion no longer applies to this plan. Check the plan again.');
      const memoKey = `${repair.key}|${out.fingerprint}`;
      const memo = (await store.get(followUpsKey(project.id))) || {};
      const existing = memo[memoKey];
      if (existing?.key && (await jira.getIssues([existing.key]))[existing.key]) {
        return { key: existing.key, title: existing.title, reused: true };
      }
      // Claim this suggestion with Forge's create-if-absent write (store.create), so two requests at the
      // same moment cannot both go on to create a work item.
      const claim = newId();
      const mine = { claim, claimedAt: now() };
      const claimKey = followUpClaimKey(project.id, memoKey);
      if (!(await store.create(claimKey, mine))) {
        const cur = await store.get(claimKey);
        if (cur?.key && (await jira.getIssues([cur.key]))[cur.key]) return { key: cur.key, title: cur.title, reused: true };
        if (cur && !cur.key && Date.parse(now()) - Date.parse(cur.claimedAt) < FOLLOW_UP_CLAIM_MS) {
          throw new UserError('This follow-up is already being made. Wait a moment, then check the plan again to see its link.');
        }
        // An old claim whose request never finished, or a work item that has since been deleted.
        // Taking it over needs a create-if-absent write for this exact old claim, so of several
        // requests that find the same old claim at the same moment, only one goes on. Takeover
        // records are kept (one small value per takeover).
        const staleId = cur ? cur.claim || cur.key || 'unknown' : 'gone';
        if (!cur && (await store.create(claimKey, mine))) {
          // The old claim disappeared in between and this request made a new one.
        } else if (!(await winTakeover(`${claimKey}:take:${staleId}`, mine))) {
          throw new UserError('This follow-up is already being made. Wait a moment, then check the plan again to see its link.');
        } else {
          // Look again before replacing: the first request may have finished in the meantime.
          const latest = await store.get(claimKey);
          if (latest?.key && (await jira.getIssues([latest.key]))[latest.key]) return { key: latest.key, title: latest.title, reused: true };
          if (latest && cur && latest.claim !== cur.claim) {
            throw new UserError('This follow-up is already being made. Wait a moment, then check the plan again to see its link.');
          }
          await store.set(claimKey, mine);
          if ((await store.get(claimKey))?.claim !== claim) {
            throw new UserError('This follow-up is already being made. Wait a moment, then check the plan again to see its link.');
          }
        }
      }
      const text = [
        ...out.result.groups.map((g) => g.sentence),
        `Suggested change: ${repair.sentence}`,
        "FundRoute does not change the plan by itself. Get the funder's approval before the plan is edited.",
        `Made from a FundRoute check run on ${friendlyDate(now().slice(0, 10))}.`,
      ].join('\n');
      const created = await jira.createWorkItems(project.key, [{ summary: repair.title, text, requireDescription: true }]).catch((error) => ({ keys: [], error }));
      if (created.error) {
        if ((await store.get(claimKey))?.claim === claim) await store.delete(claimKey);
        throw created.error;
      }
      const key = created.keys[0];
      await store.set(claimKey, { claim, key, title: repair.title });
      const next = { ...((await store.get(followUpsKey(project.id))) || memo) };
      delete next[memoKey];
      next[memoKey] = { key, title: repair.title };
      const entries = Object.entries(next).slice(-MAX_FOLLOW_UPS);
      await store.set(followUpsKey(project.id), Object.fromEntries(entries));
      return { key, title: repair.title, reused: false };
    },

    // For the work item panel: the cost lines on this work item and how the latest receipt pays them.
    async issueView({ context }) {
      const project = projectFrom(context);
      await requirePermission(jira, project.key);
      const issueKey = context?.extension?.issue?.key;
      if (!issueKey) throw new UserError('Open this panel from a work item.');
      const plan = normalizePlan(await readPlan(project.id)).plan;
      const latest = await readLatestReceipt(project.id);
      const lines = plan.costs.filter((c) => c.issueKey === issueKey);
      const current = latest ? latest.fingerprint === fingerprint(plan) && revision(normalizePlan(latest.plan).plan) === revision(plan) : false;
      const fundName = (id, from) => from.funds.find((f) => f.id === id)?.name || id;
      return {
        issueKey,
        lines: lines.map((c) => ({ id: c.id, label: c.label, category: c.category, date: friendlyDate(c.date), amount: formatCents(c.amountCents) })),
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
      // Let Forge handle a sign in problem itself instead of hiding it behind a generic message.
      if (e?.status === 401 || /NEEDS_AUTHENTICATION/.test(`${e?.name} ${e?.message}`)) throw e;
      console.error('FundRoute error', e?.message);
      return { ok: false, error: 'Something went wrong. Try again, and check the app logs if it keeps happening.' };
    }
  };
}
