// Plain functions that turn plans and results into what the page shows. Kept free of UI Kit so
// they can be tested offline.
import { centsToInput, formatCents } from '../engine/money.js';

let counter = 0;
export function newId(prefix, existing) {
  const ids = new Set(existing.map((x) => x.id));
  let id;
  do id = `${prefix}${Date.now().toString(36)}${(counter++).toString(36)}`;
  while (ids.has(id));
  return id;
}

// The page edits text, so amounts are shown as text and parsed again on the server.
export function toDraft(plan) {
  return {
    costs: plan.costs.map((c) => ({ ...c, amount: c.amountCents ? centsToInput(c.amountCents) : c.amount ?? '' })),
    funds: plan.funds.map((f) => ({ ...f, available: f.availableCents ? centsToInput(f.availableCents) : f.available ?? '' })),
  };
}

export function fromDraft(draft) {
  return {
    costs: draft.costs.map(({ amountCents, ...c }) => ({ ...c, amount: c.amount })),
    funds: draft.funds.map(({ availableCents, ...f }) => ({ ...f, available: f.available })),
  };
}

export function blankCost(draft) {
  return { id: newId('c', draft.costs), label: '', issueKey: '', category: 'Staff', date: '', amount: '' };
}

export function blankFund(draft) {
  return { id: newId('f', draft.funds), name: '', categories: [], start: '', end: '', available: '', note: '' };
}

export function sameDraft(a, b) {
  return JSON.stringify(fromDraft(a)) === JSON.stringify(fromDraft(b));
}

export function errorsFor(errors, where) {
  return Object.fromEntries((errors || []).filter((e) => e.where === where).map((e) => [e.field, e.message]));
}

export function headline(out) {
  if (!out) return null;
  if (out.state === 'invalid') return { appearance: 'error', title: 'Some inputs need fixing', text: `${out.errors.length} field(s) need attention before the plan can be checked.` };
  if (out.state === 'incomplete') return { appearance: 'error', title: 'Inputs are incomplete', text: 'Some linked work items cannot be read, so no allocation is shown. A missing cost could make a short plan look funded.' };
  if (out.state === 'empty') return { appearance: 'information', title: 'Nothing to check yet', text: out.message };
  const r = out.result;
  if (r.status === 'funded') {
    return { appearance: 'success', title: 'Every cost can be paid within the funding rules', text: `${formatCents(r.allocatedCents)} allocated, ${formatCents(r.availableCents - r.allocatedCents)} left over.` };
  }
  const balanced = r.availableCents >= r.demandCents;
  return {
    appearance: 'warning',
    title: `${formatCents(r.shortfallCents)} cannot be covered${balanced ? ', even though the totals balance' : ''}`,
    text: balanced
      ? `The pots hold ${formatCents(r.availableCents)} and the costs need ${formatCents(r.demandCents)}, but the rules on what each pot may pay for leave ${formatCents(r.shortfallCents)} uncovered.`
      : `The costs need ${formatCents(r.demandCents)} and the pots hold ${formatCents(r.availableCents)}.`,
  };
}

export function allocationRows(out) {
  const { plan, result, issues } = out;
  const fundName = new Map(plan.funds.map((f) => [f.id, f.name]));
  return plan.costs.map((c) => {
    const pc = result.perCost.find((x) => x.costId === c.id);
    const paid = result.allocations.filter((a) => a.costId === c.id);
    return {
      id: c.id,
      label: c.label,
      issueKey: c.issueKey,
      issueSummary: c.issueKey ? issues[c.issueKey]?.summary || '' : '',
      issueStatus: c.issueKey ? issues[c.issueKey]?.status || '' : '',
      category: c.category,
      date: c.date,
      amount: formatCents(c.amountCents),
      paidBy: paid.map((a) => `${fundName.get(a.fundId)} ${formatCents(a.cents)}`).join(' + ') || 'nothing',
      short: pc.shortCents > 0 ? formatCents(pc.shortCents) : '',
    };
  });
}

export function fundRows(out) {
  const { plan, result } = out;
  return plan.funds.map((f) => {
    const p = result.perFund.find((x) => x.fundId === f.id);
    return {
      id: f.id,
      name: f.name,
      rules: `${f.categories.join(', ')} · ${f.start} to ${f.end}`,
      used: formatCents(p.usedCents),
      left: formatCents(p.leftCents),
      share: f.availableCents ? p.usedCents / f.availableCents : 0,
    };
  });
}

export function comparisonText(c) {
  if (!c) return 'No receipt saved yet.';
  if (c.current) return `Matches the receipt saved ${c.savedAt.slice(0, 16).replace('T', ' ')} UTC.`;
  const n = c.diff.costs.length + c.diff.funds.length;
  return `${n} change(s) since the receipt saved ${c.savedAt.slice(0, 16).replace('T', ' ')} UTC. Save a new receipt to record this version.`;
}

export function deltaText(d) {
  if (!d) return '';
  const parts = [];
  if (d.allocatedCents) parts.push(`allocated ${d.allocatedCents > 0 ? 'up' : 'down'} ${formatCents(Math.abs(d.allocatedCents))}`);
  if (d.shortfallCents) parts.push(`shortfall ${d.shortfallCents > 0 ? 'up' : 'down'} ${formatCents(Math.abs(d.shortfallCents))}`);
  return parts.length ? `Compared with that receipt: ${parts.join(', ')}.` : 'Same result as that receipt.';
}

export { formatCents };
