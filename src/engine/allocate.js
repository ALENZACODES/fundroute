import { FlowGraph } from './flow.js';
import { blockReasons, isEligible } from './eligibility.js';
import { formatCents } from './money.js';

// Pots that close first are used first, so money that is about to expire is not left idle.
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function fundOrder(funds) {
  return funds
    .map((f, i) => ({ f, i }))
    .sort((a, b) => cmp(a.f.end, b.f.end) || a.f.categories.length - b.f.categories.length || cmp(a.f.id, b.f.id) || a.i - b.i)
    .map((x) => x.f.id);
}

// When money runs short, costs planned later are left uncovered first, since there is more
// time to find money for them.
export function costOrder(costs) {
  return costs
    .map((c, i) => ({ c, i }))
    .sort((a, b) => cmp(a.c.date, b.c.date) || cmp(a.c.id, b.c.id) || a.i - b.i)
    .map((x) => x.c.id);
}

// plan must come from normalizePlan with no errors. The answer does not depend on the order of the
// rows: the solver always sees costs and pots sorted by id, and the result is put back in row order.
export function allocate(plan) {
  const byId = (a, b) => cmp(a.id, b.id);
  const r = allocateSorted({ ...plan, costs: [...plan.costs].sort(byId), funds: [...plan.funds].sort(byId) });
  const ci = new Map(plan.costs.map((c, i) => [c.id, i]));
  const fi = new Map(plan.funds.map((f, i) => [f.id, i]));
  r.allocations.sort((x, y) => fi.get(x.fundId) - fi.get(y.fundId) || ci.get(x.costId) - ci.get(y.costId));
  r.perCost.sort((x, y) => ci.get(x.costId) - ci.get(y.costId));
  r.perFund.sort((x, y) => fi.get(x.fundId) - fi.get(y.fundId));
  for (const g of r.groups) {
    g.costIds.sort((x, y) => ci.get(x) - ci.get(y));
    g.fundIds.sort((x, y) => fi.get(x) - fi.get(y));
    g.shortCostIds.sort((x, y) => ci.get(x) - ci.get(y));
    g.idleFunds.sort((x, y) => fi.get(x.fundId) - fi.get(y.fundId));
  }
  r.groups.sort((x, y) => y.gapCents - x.gapCents || ci.get(x.costIds[0]) - ci.get(y.costIds[0]));
  return r;
}

function allocateSorted(plan) {
  const { funds, costs } = plan;
  const F = funds.length;
  const C = costs.length;
  const S = 0;
  const T = F + C + 1;
  const g = new FlowGraph(F + C + 2);
  const rank = new Map(fundOrder(funds).map((id, r) => [id, r]));

  funds.forEach((f, i) => g.addEdge(S, 1 + i, f.availableCents, 0));
  const pairEdges = [];
  funds.forEach((f, i) => {
    costs.forEach((c, j) => {
      if (isEligible(f, c)) pairEdges.push({ e: g.addEdge(1 + i, 1 + F + j, c.amountCents, rank.get(f.id)), i, j });
    });
  });
  // Fund rank is always smaller than one step of cost rank, so the date rule for shortages wins
  // and the closing date rule only breaks ties between pots.
  const costRank = new Map(costOrder(costs).map((id, r) => [id, r * (F + 1)]));
  const costEdges = costs.map((c, j) => g.addEdge(1 + F + j, T, c.amountCents, costRank.get(c.id)));
  g.run(S, T);

  const allocations = pairEdges
    .filter((p) => g.flow[p.e] > 0)
    .map((p) => ({ fundId: funds[p.i].id, costId: costs[p.j].id, cents: g.flow[p.e] }));

  const perCost = costs.map((c, j) => {
    const covered = g.flow[costEdges[j]];
    return { costId: c.id, amountCents: c.amountCents, coveredCents: covered, shortCents: c.amountCents - covered };
  });
  const perFund = funds.map((f) => {
    const used = allocations.filter((a) => a.fundId === f.id).reduce((s, a) => s + a.cents, 0);
    return { fundId: f.id, availableCents: f.availableCents, usedCents: used, leftCents: f.availableCents - used };
  });

  const demandCents = costs.reduce((s, c) => s + c.amountCents, 0);
  const availableCents = funds.reduce((s, f) => s + f.availableCents, 0);
  const allocatedCents = allocations.reduce((s, a) => s + a.cents, 0);
  const shortfallCents = demandCents - allocatedCents;

  const result = {
    status: shortfallCents === 0 ? 'funded' : 'short',
    demandCents,
    availableCents,
    allocatedCents,
    shortfallCents,
    allocations,
    perCost,
    perFund,
    groups: [],
  };
  if (shortfallCents > 0) result.groups = bottlenecks(plan, g, F, C, T, perCost, perFund);
  return result;
}

// After a maximum flow, the costs and pots that can still reach the sink form groups where
// the costs need more than every pot allowed to pay them holds. Each group is a proof that
// the shortfall cannot be avoided with the rules as entered.
function bottlenecks(plan, g, F, C, T, perCost, perFund) {
  const { funds, costs } = plan;
  const reach = g.canReach(T);
  const costIn = costs.map((_, j) => reach[1 + F + j]);
  const fundIn = funds.map((_, i) => reach[1 + i]);

  // split into connected parts of the eligibility graph
  const part = new Array(F + C).fill(-1);
  let parts = 0;
  for (let j = 0; j < C; j++) {
    if (!costIn[j] || part[F + j] !== -1) continue;
    const stack = [F + j];
    part[F + j] = parts;
    while (stack.length) {
      const x = stack.pop();
      if (x >= F) {
        const c = costs[x - F];
        funds.forEach((f, i) => {
          if (fundIn[i] && part[i] === -1 && isEligible(f, c)) {
            part[i] = parts;
            stack.push(i);
          }
        });
      } else {
        const f = funds[x];
        costs.forEach((c, k) => {
          if (costIn[k] && part[F + k] === -1 && isEligible(f, c)) {
            part[F + k] = parts;
            stack.push(F + k);
          }
        });
      }
    }
    parts++;
  }

  const groups = [];
  for (let p = 0; p < parts; p++) {
    const gc = costs.filter((_, j) => part[F + j] === p);
    const gf = funds.filter((_, i) => part[i] === p);
    const need = gc.reduce((s, c) => s + c.amountCents, 0);
    const hold = gf.reduce((s, f) => s + f.availableCents, 0);
    const idle = funds
      .filter((_, i) => part[i] !== p)
      .map((f) => ({ f, left: perFund.find((x) => x.fundId === f.id).leftCents }))
      .filter((x) => x.left > 0)
      .map(({ f, left }) => ({
        fundId: f.id,
        leftCents: left,
        blocked: gc.map((c) => ({ costId: c.id, reasons: blockReasons(f, c) })),
      }))
      .map((x) => ({ ...x, sentence: idleSentence(funds.find((f) => f.id === x.fundId), x) }));
    const shortCosts = gc.filter((c) => perCost.find((x) => x.costId === c.id).shortCents > 0).map((c) => c.id);
    groups.push({
      costIds: gc.map((c) => c.id),
      fundIds: gf.map((f) => f.id),
      needCents: need,
      eligibleCents: hold,
      gapCents: need - hold,
      shortCostIds: shortCosts,
      idleFunds: idle,
      sentence: groupSentence(gc, gf, need, hold),
    });
  }
  return groups.sort((a, b) => b.gapCents - a.gapCents);
}

function idleSentence(f, idle) {
  const allCategory = idle.blocked.every((b) => b.reasons.some((r) => r.code === 'category'));
  if (allCategory) {
    return `${f.name} still has ${formatCents(idle.leftCents)} left, but it may only pay for ${list(f.categories)} costs, and none of these costs is in those categories.`;
  }
  const texts = [...new Set(idle.blocked.flatMap((b) => b.reasons.map((r) => r.text)))];
  return `${f.name} still has ${formatCents(idle.leftCents)} left, but it cannot pay for any of these costs: ${texts.slice(0, 3).join(' ')}${texts.length > 3 ? ` (and ${texts.length - 3} more reasons)` : ''}`;
}

function list(xs) {
  if (xs.length <= 1) return xs.join('');
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}

function groupSentence(gc, gf, need, hold) {
  const costs = list(gc.map((c) => c.label));
  if (gf.length === 0) {
    return `No funding pot is allowed to pay for ${costs} (${formatCents(need)}).`;
  }
  return `${costs} need ${formatCents(need)}, but the only pots allowed to pay for them (${list(gf.map((f) => f.name))}) hold ${formatCents(hold)} in total, so ${formatCents(need - hold)} cannot be covered.`;
}
