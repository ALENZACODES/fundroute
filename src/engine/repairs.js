import { allocate } from './allocate.js';
import { friendlyDate } from './dates.js';
import { blockReasons } from './eligibility.js';
import { formatCents } from './money.js';

// What if checks for a short plan: for each pot with money left over and each blocked cost,
// try relaxing one rule and see how much more could be covered. These change no data; a
// rule change is only real once the funder agrees to it.
export function repairOptions(plan, result, limit = 5) {
  if (result.status !== 'short') return [];
  const tried = new Map();
  const tryPlan = (key, text, action, kind, nextPlan) => {
    if (tried.has(key)) return;
    const r = allocate(nextPlan);
    const gain = r.allocatedCents - result.allocatedCents;
    tried.set(key, { key, kind, text, action, gainCents: gain, shortfallAfterCents: r.shortfallCents });
  };

  for (const group of result.groups) {
    for (const idle of group.idleFunds) {
      const fund = plan.funds.find((f) => f.id === idle.fundId);
      for (const b of idle.blocked) {
        const cost = plan.costs.find((c) => c.id === b.costId);
        const codes = b.reasons.map((r) => r.code);
        if (codes.includes('category')) {
          tryPlan(
            `cat:${fund.id}:${cost.category}`,
            `${fund.name} also pays for ${cost.category} costs`,
            `Ask ${fund.name} to also pay for ${cost.category} costs`,
            'fund rule',
            withFund(plan, fund.id, (f) => ({ ...f, categories: [...f.categories, cost.category] })),
          );
        }
        if (codes.length === 1 && (codes[0] === 'after' || codes[0] === 'before')) {
          const newDate = codes[0] === 'after' ? fund.end : fund.start;
          const what = cost.issueKey ? `${cost.label} (${cost.issueKey})` : cost.label;
          tryPlan(
            `date:${cost.id}:${fund.id}`,
            `${what} is moved to ${friendlyDate(newDate)}, inside the dates of ${fund.name}`,
            `Move ${what} to ${friendlyDate(newDate)}, inside the dates of ${fund.name}`,
            'cost date',
            withCost(plan, cost.id, (c) => ({ ...c, date: newDate })),
          );
        }
      }
    }
  }
  return [...tried.values()]
    .filter((o) => o.gainCents > 0)
    .sort((a, b) => b.gainCents - a.gainCents || a.key.localeCompare(b.key))
    .slice(0, limit)
    .map((o) => ({
      ...o,
      sentence: `If ${o.text}: covers ${formatCents(o.gainCents)} more${o.shortfallAfterCents === 0 ? ', and the plan is fully funded' : ''}.`,
      title: `${o.action} (covers ${formatCents(o.gainCents)})`.slice(0, 250),
    }));
}

function withFund(plan, id, fn) {
  return { ...plan, funds: plan.funds.map((f) => (f.id === id ? fn(f) : f)) };
}

function withCost(plan, id, fn) {
  return { ...plan, costs: plan.costs.map((c) => (c.id === id ? fn(c) : c)) };
}

// For one cost: every pot and whether it can pay, with the reason when it cannot.
export function costOptions(plan, result, costId) {
  const cost = plan.costs.find((c) => c.id === costId);
  if (!cost) return [];
  return plan.funds.map((f) => {
    const reasons = blockReasons(f, cost);
    const paid = result.allocations.find((a) => a.fundId === f.id && a.costId === costId);
    const left = result.perFund.find((p) => p.fundId === f.id).leftCents;
    let state = 'pays';
    let text = paid ? `Pays ${formatCents(paid.cents)}.` : '';
    if (reasons.length) {
      state = 'blocked';
      text = reasons.map((r) => r.text).join(' ');
    } else if (!paid) {
      state = left > 0 ? 'unused' : 'empty';
      text = left > 0 ? 'Allowed, not needed.' : `Allowed, but its money is already used by other costs.`;
    }
    return { fundId: f.id, state, text };
  });
}
