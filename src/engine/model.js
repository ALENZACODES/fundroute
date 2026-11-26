import { parseMoney } from './money.js';
import { isDate } from './dates.js';

export const MAX_FUNDS = 5;
export const MAX_COSTS = 20;

export const CATEGORIES = [
  'Staff',
  'Contractors',
  'Equipment',
  'Supplies',
  'Travel',
  'Rent',
  'Software',
  'Outreach',
  'Training',
  'Administration',
];

const ISSUE_KEY = /^[A-Z][A-Z0-9_]+-[1-9]\d*$/;

function text(v, max) {
  return String(v ?? '').trim().slice(0, max);
}

function amount(v) {
  if (Number.isSafeInteger(v) && v > 0) return { ok: true, cents: v };
  return parseMoney(v);
}

// Turns what a person typed into a clean plan, and lists every problem it finds.
// A plan with errors is never allocated.
export function normalizePlan(raw = {}) {
  const errors = [];
  const add = (where, field, message) => errors.push({ where, field, message });
  const rawCosts = Array.isArray(raw.costs) ? raw.costs : [];
  const rawFunds = Array.isArray(raw.funds) ? raw.funds : [];

  if (rawCosts.length > MAX_COSTS) add('plan', 'costs', `This version supports up to ${MAX_COSTS} cost lines.`);
  if (rawFunds.length > MAX_FUNDS) add('plan', 'funds', `This version supports up to ${MAX_FUNDS} funding pots.`);

  const costIds = new Set();
  const costs = rawCosts.slice(0, MAX_COSTS).map((c, i) => {
    const id = text(c.id, 40) || `c${i + 1}`;
    const where = `cost ${i + 1}`;
    if (costIds.has(id)) add(where, 'id', 'Two cost lines share the same id.');
    costIds.add(id);
    const label = text(c.label, 120);
    if (!label) add(where, 'label', 'Give the cost line a short name.');
    const issueKey = text(c.issueKey, 32).toUpperCase();
    if (issueKey && !ISSUE_KEY.test(issueKey)) add(where, 'issueKey', `"${issueKey}" is not a Jira work item key like FR-12.`);
    const category = text(c.category, 40);
    if (!CATEGORIES.includes(category)) add(where, 'category', 'Pick a cost category.');
    const date = text(c.date, 10);
    if (!isDate(date)) add(where, 'date', 'Enter the planned date as YYYY-MM-DD.');
    const m = amount(c.amountCents ?? c.amount);
    if (!m.ok) add(where, 'amount', m.error);
    return { id, label, issueKey, category, date, amountCents: m.ok ? m.cents : 0 };
  });

  const seenLines = new Map();
  costs.forEach((c, i) => {
    if (!c.issueKey) return;
    const k = `${c.issueKey}|${c.category}|${c.date}|${c.amountCents}`;
    if (seenLines.has(k)) add(`cost ${i + 1}`, 'issueKey', `Same work item, category, date and amount as cost ${seenLines.get(k) + 1}. Is it entered twice?`);
    else seenLines.set(k, i);
  });

  const fundIds = new Set();
  const fundNames = new Set();
  const funds = rawFunds.slice(0, MAX_FUNDS).map((f, i) => {
    const id = text(f.id, 40) || `f${i + 1}`;
    const where = `fund ${i + 1}`;
    if (fundIds.has(id)) add(where, 'id', 'Two funding pots share the same id.');
    fundIds.add(id);
    const name = text(f.name, 80);
    if (!name) add(where, 'name', 'Give the funding pot a name.');
    else if (fundNames.has(name.toLowerCase())) add(where, 'name', 'Two funding pots have the same name.');
    fundNames.add(name.toLowerCase());
    const categories = [...new Set((Array.isArray(f.categories) ? f.categories : []).map((x) => text(x, 40)))];
    const unknown = categories.filter((x) => !CATEGORIES.includes(x));
    if (unknown.length) add(where, 'categories', `Unknown categories: ${unknown.join(', ')}.`);
    if (categories.length === 0) add(where, 'categories', 'Pick at least one cost category this pot can pay for.');
    const start = text(f.start, 10);
    const end = text(f.end, 10);
    if (!isDate(start)) add(where, 'start', 'Enter the first eligible date as YYYY-MM-DD.');
    if (!isDate(end)) add(where, 'end', 'Enter the last eligible date as YYYY-MM-DD.');
    if (isDate(start) && isDate(end) && start > end) add(where, 'end', 'The last eligible date is before the first.');
    const m = amount(f.availableCents ?? f.available);
    if (!m.ok) add(where, 'available', m.error);
    const note = text(f.note, 300);
    return {
      id,
      name,
      categories: categories.filter((x) => CATEGORIES.includes(x)).sort((a, b) => CATEGORIES.indexOf(a) - CATEGORIES.indexOf(b)),
      start,
      end,
      availableCents: m.ok ? m.cents : 0,
      note,
    };
  });

  return { plan: { costs, funds }, errors };
}
