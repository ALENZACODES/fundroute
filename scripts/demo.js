// Runs the made up example through the same engine the app uses and prints what the page shows.
// Usage: npm run demo
import { allocate, costOptions, formatCents, friendlyDate, normalizePlan, examplePlan, repairOptions, verifyAllocation } from '../src/engine/index.js';
import { stateLabel } from '../src/frontend/view.js';

const show = (title, plan) => {
  const r = allocate(plan);
  console.log(`\n== ${title}`);
  console.log(`Costs need ${formatCents(r.demandCents)}. Pots hold ${formatCents(r.availableCents)}. Allocated ${formatCents(r.allocatedCents)}. Not covered ${formatCents(r.shortfallCents)}.`);
  for (const g of r.groups) {
    console.log(`Why: ${g.sentence}`);
    for (const idle of g.idleFunds) console.log(`  ${idle.sentence}`);
  }
  const repairs = repairOptions(plan, r);
  if (repairs.length) {
    console.log('What would close the gap (what if checks, nothing changed):');
    for (const o of repairs) console.log(`  ${o.sentence}`);
  }
  console.log('Allocation:');
  for (const c of plan.costs) {
    const paid = r.allocations.filter((a) => a.costId === c.id).map((a) => `${plan.funds.find((f) => f.id === a.fundId).name} ${formatCents(a.cents)}`);
    const short = r.perCost.find((x) => x.costId === c.id).shortCents;
    console.log(`  ${c.label.padEnd(26)} ${c.category.padEnd(12)} ${friendlyDate(c.date).padEnd(12)}  ${formatCents(c.amountCents).padStart(14)}  ${paid.join(' + ') || 'nothing'}${short ? `  (not covered ${formatCents(short)})` : ''}`);
  }
  const v = verifyAllocation(plan, r);
  console.log(`Independent check: ${v.checks.filter((c) => c.ok).length} of ${v.checks.length} passed.`);
  return r;
};

const { plan } = normalizePlan(examplePlan((ref) => `FR-${['coordinator', 'instructor', 'equipment', 'supplies', 'venue', 'outreach'].indexOf(ref) + 1}`));
const r = show('Made up example, as loaded', plan);

console.log('\nWhy can or cannot each pot pay for Cooking instructor fees?');
for (const o of costOptions(plan, r, 'c2')) console.log(`  ${stateLabel(o.state).padEnd(22)} ${plan.funds.find((f) => f.id === o.fundId).name}: ${o.text}`);

const agreed = { ...plan, funds: plan.funds.map((f) => (f.id === 'f2' ? { ...f, categories: [...f.categories, 'Contractors'] } : f)) };
show('After the equipment funder agrees to cover instructors', agreed);
