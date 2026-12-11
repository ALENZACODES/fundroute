import { createHash } from 'node:crypto';

// A short hash of exactly the inputs the allocation depends on, in a fixed order.
export function canonicalPlan(plan) {
  const costs = [...plan.costs]
    .map((c) => ({ id: c.id, label: c.label, issueKey: c.issueKey, category: c.category, date: c.date, amountCents: c.amountCents }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const funds = [...plan.funds]
    .map((f) => ({ id: f.id, name: f.name, categories: [...f.categories].sort(), start: f.start, end: f.end, availableCents: f.availableCents }))
    .sort((a, b) => a.id.localeCompare(b.id));
  return JSON.stringify({ costs, funds });
}

export function fingerprint(plan) {
  return createHash('sha256').update(canonicalPlan(plan)).digest('hex').slice(0, 16);
}

// A version of the whole saved document: every field, including the funding rule notes, in the order
// the rows are kept. Saves are checked against this, so a change of order or of a note is a change.
export function revision(plan) {
  return createHash('sha256').update(JSON.stringify({ costs: plan.costs, funds: plan.funds })).digest('hex').slice(0, 16);
}
