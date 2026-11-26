import { normalizePlan } from '../src/engine/model.js';

export function fund(id, categories, availableCents, start = '2027-01-01', end = '2027-12-31', name = `Fund ${id}`) {
  return { id, name, categories, availableCents, start, end };
}

export function cost(id, category, amountCents, date = '2027-06-01', label = `Cost ${id}`, issueKey = '') {
  return { id, label, category, amountCents, date, issueKey };
}

export function plan(funds, costs) {
  const { plan: p, errors } = normalizePlan({ funds, costs });
  if (errors.length) throw new Error(JSON.stringify(errors));
  return p;
}

// Brute force maximum by Hall's theorem for divisible costs: the most that can be covered is
// total demand minus the worst deficiency over every subset of costs.
export function bruteForceMax(p) {
  const n = p.costs.length;
  const ok = (f, c) => f.categories.includes(c.category) && f.start <= c.date && c.date <= f.end;
  let worst = 0;
  for (let mask = 1; mask < 1 << n; mask++) {
    const sub = p.costs.filter((_, i) => mask & (1 << i));
    const need = sub.reduce((s, c) => s + c.amountCents, 0);
    const hold = p.funds.filter((f) => sub.some((c) => ok(f, c))).reduce((s, f) => s + f.availableCents, 0);
    worst = Math.max(worst, need - hold);
  }
  return p.costs.reduce((s, c) => s + c.amountCents, 0) - worst;
}

// Small seeded random generator so failures can be replayed.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
