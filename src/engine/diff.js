import { friendlyDate } from './dates.js';
import { formatCents } from './money.js';

const COST_FIELDS = ['label', 'issueKey', 'category', 'date', 'amountCents'];
const FUND_FIELDS = ['name', 'categories', 'start', 'end', 'availableCents', 'note'];

function show(field, v) {
  if (field.endsWith('Cents')) return formatCents(v);
  if (Array.isArray(v)) return v.join(', ') || 'none';
  if (field === 'date' || field === 'start' || field === 'end') return v === '' ? 'blank' : friendlyDate(v);
  return v === '' ? 'blank' : String(v);
}

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function diffList(before, after, fields, nameOf) {
  const b = new Map(before.map((x) => [x.id, x]));
  const a = new Map(after.map((x) => [x.id, x]));
  const out = [];
  for (const [id, x] of a) {
    if (!b.has(id)) out.push({ id, change: 'added', name: nameOf(x), text: `${nameOf(x)} added` });
  }
  for (const [id, x] of b) {
    if (!a.has(id)) out.push({ id, change: 'removed', name: nameOf(x), text: `${nameOf(x)} removed` });
  }
  for (const [id, x] of a) {
    const old = b.get(id);
    if (!old) continue;
    for (const f of fields) {
      if (!same(old[f], x[f])) {
        out.push({ id, change: 'changed', name: nameOf(x), field: f, text: `${nameOf(x)}: ${f.replace('Cents', '')} ${show(f, old[f])} to ${show(f, x[f])}` });
      }
    }
  }
  return out;
}

// What changed between a saved plan and the current one, in words a person can check.
export function diffPlans(before, after) {
  const costs = diffList(before.costs, after.costs, COST_FIELDS, (c) => c.label || c.id);
  const funds = diffList(before.funds, after.funds, FUND_FIELDS, (f) => f.name || f.id);
  // Rows that are in both plans but in a different order relative to each other.
  const moved = (b, a) => {
    const keep = new Set(a.map((x) => x.id));
    const was = new Set(b.map((x) => x.id));
    return JSON.stringify(b.filter((x) => keep.has(x.id)).map((x) => x.id)) !== JSON.stringify(a.filter((x) => was.has(x.id)).map((x) => x.id));
  };
  if (moved(before.funds, after.funds)) funds.push({ change: 'reordered', text: 'Funding pot order changed' });
  if (moved(before.costs, after.costs)) costs.push({ change: 'reordered', text: 'Cost line order changed' });
  return { costs, funds, changed: costs.length + funds.length > 0 };
}

export function resultDelta(before, after) {
  return {
    allocatedCents: after.allocatedCents - before.allocatedCents,
    shortfallCents: after.shortfallCents - before.shortfallCents,
    statusBefore: before.status,
    statusAfter: after.status,
  };
}
