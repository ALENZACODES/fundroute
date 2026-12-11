// An independent check of an allocation. It does not reuse the solver or the eligibility
// helper: it rereads the rules and adds up the cents itself. If every check passes, the
// allocation is valid and, when there is a shortfall, the groups prove no valid allocation
// could cover more.

function allowed(f, c) {
  return f.categories.indexOf(c.category) !== -1 && f.start <= c.date && c.date <= f.end;
}

export function verifyAllocation(plan, result) {
  const checks = [];
  const check = (name, ok, detail = '') => checks.push({ name, ok: Boolean(ok), detail });
  const fundById = new Map(plan.funds.map((f) => [f.id, f]));
  const costById = new Map(plan.costs.map((c) => [c.id, c]));

  const bad = result.allocations.filter((a) => {
    const f = fundById.get(a.fundId);
    const c = costById.get(a.costId);
    return !f || !c || !Number.isSafeInteger(a.cents) || a.cents <= 0 || !allowed(f, c);
  });
  check('Every allocated amount follows the pot\'s category and date rules', bad.length === 0, bad.map((a) => `${a.fundId} to ${a.costId}`).join(', '));

  const usedBy = new Map();
  const paidTo = new Map();
  for (const a of result.allocations) {
    usedBy.set(a.fundId, (usedBy.get(a.fundId) || 0) + a.cents);
    paidTo.set(a.costId, (paidTo.get(a.costId) || 0) + a.cents);
  }
  const over = plan.funds.filter((f) => (usedBy.get(f.id) || 0) > f.availableCents);
  check('No pot pays out more than it holds', over.length === 0, over.map((f) => f.name).join(', '));
  const overpaid = plan.costs.filter((c) => (paidTo.get(c.id) || 0) > c.amountCents);
  check('No cost receives more than it needs', overpaid.length === 0, overpaid.map((c) => c.label).join(', '));

  const demand = plan.costs.reduce((s, c) => s + c.amountCents, 0);
  const paid = [...paidTo.values()].reduce((s, x) => s + x, 0);
  check('Totals add up', paid === result.allocatedCents && demand - paid === result.shortfallCents, `${paid} allocated, ${demand - paid} short`);

  if (result.shortfallCents === 0) {
    check('Every cost is fully covered', plan.costs.every((c) => paidTo.get(c.id) === c.amountCents));
    check('Shortfall groups', result.groups.length === 0);
  } else {
    let proven = 0;
    let groupsOk = true;
    const seen = new Set();
    for (const g of result.groups) {
      const costs = g.costIds.map((id) => costById.get(id));
      // An unknown cost, a cost already used by an earlier group, or the same cost twice in this group.
      if (costs.some((c) => !c || seen.has(c.id)) || new Set(g.costIds).size !== g.costIds.length) {
        groupsOk = false;
        continue;
      }
      costs.forEach((c) => seen.add(c.id));
      const eligible = plan.funds.filter((f) => costs.some((c) => allowed(f, c)));
      const need = costs.reduce((s, c) => s + c.amountCents, 0);
      const hold = eligible.reduce((s, f) => s + f.availableCents, 0);
      if (need - hold !== g.gapCents || need - hold <= 0) groupsOk = false;
      proven += Math.max(0, need - hold);
    }
    check('Each shortfall group needs more than every pot allowed to pay it holds', groupsOk);
    check(
      'The groups account for the whole shortfall, so no allocation can cover more',
      groupsOk && proven === result.shortfallCents,
      `${proven} proven of ${result.shortfallCents}`,
    );
  }
  return { ok: checks.every((c) => c.ok), checks };
}
