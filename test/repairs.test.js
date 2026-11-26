import test from 'node:test';
import assert from 'node:assert/strict';
import { allocate } from '../src/engine/allocate.js';
import { costOptions, repairOptions } from '../src/engine/repairs.js';
import { normalizePlan } from '../src/engine/model.js';
import { examplePlan } from '../src/engine/sample.js';
import { cost, fund, plan } from './helpers.js';

test('suggests the rule change that closes the gap, with the exact amount', () => {
  const p = plan(
    [fund('lab', ['Staff'], 1000, '2027-01-01', '2027-12-31', 'Labour grant'), fund('eq', ['Equipment'], 1000, '2027-01-01', '2027-12-31', 'Equipment fund')],
    [cost('w', 'Staff', 1200, '2027-06-01', 'Wages'), cost('e', 'Equipment', 800)],
  );
  const opts = repairOptions(p, allocate(p));
  assert.equal(opts.length, 1);
  assert.equal(opts[0].sentence, 'If Equipment fund also pays for Staff costs: covers CAD 2.00 more, and the plan is fully funded.');
});

test('suggests moving a cost date into a window when only the date blocks it', () => {
  const p = plan(
    [fund('g', ['Rent'], 1000, '2027-01-01', '2027-05-31', 'Grant')],
    [cost('r', 'Rent', 600, '2027-06-30', 'Hall rental')],
  );
  const opts = repairOptions(p, allocate(p));
  assert.equal(opts[0].kind, 'cost date');
  assert.equal(opts[0].sentence, 'If Hall rental is moved to May 31, 2027, inside the dates of Grant: covers CAD 6.00 more, and the plan is fully funded.');
});

test('offers nothing when the plan is funded or nothing would help', () => {
  const funded = plan([fund('a', ['Staff'], 1000)], [cost('1', 'Staff', 500)]);
  assert.deepEqual(repairOptions(funded, allocate(funded)), []);
  const broke = plan([fund('a', ['Staff'], 100)], [cost('1', 'Staff', 500)]);
  assert.deepEqual(repairOptions(broke, allocate(broke)), []);
});

test('the example: letting the equipment fund pay instructors fully funds the plan', () => {
  const p = normalizePlan(examplePlan()).plan;
  const opts = repairOptions(p, allocate(p));
  assert.ok(opts.some((o) => o.sentence === 'If Example equipment fund also pays for Contractors costs: covers CAD 1,500.00 more, and the plan is fully funded.'));
});

test('explains, for one cost, what each pot can do', () => {
  const p = plan(
    [fund('a', ['Staff'], 1000, '2027-01-01', '2027-12-31', 'A'), fund('b', ['Rent'], 1000, '2027-01-01', '2027-12-31', 'B'), fund('c', ['Staff'], 1000, '2027-01-01', '2027-12-31', 'C')],
    [cost('1', 'Staff', 1000, '2027-06-01', 'Wages')],
  );
  const opts = costOptions(p, allocate(p), '1');
  assert.deepEqual(opts.map((o) => o.state).sort(), ['blocked', 'pays', 'unused']);
  assert.match(opts.find((o) => o.fundId === 'b').text, /B does not pay for Staff costs \(it allows Rent\)/);
});

test('each suggestion has a short title for a follow-up work item, naming the work item when there is one', () => {
  const p = plan(
    [fund('g', ['Rent'], 1000, '2027-01-01', '2027-05-31', 'Grant')],
    [cost('r', 'Rent', 600, '2027-06-30', 'Hall rental', 'FR-5')],
  );
  const [o] = repairOptions(p, allocate(p));
  assert.equal(o.title, 'Move Hall rental (FR-5) to May 31, 2027, inside the dates of Grant (covers CAD 6.00)');
  const q = plan(
    [fund('lab', ['Staff'], 1000, '2027-01-01', '2027-12-31', 'Labour grant'), fund('eq', ['Equipment'], 1000, '2027-01-01', '2027-12-31', 'Equipment fund')],
    [cost('w', 'Staff', 1200, '2027-06-01', 'Wages'), cost('e', 'Equipment', 800)],
  );
  assert.equal(repairOptions(q, allocate(q))[0].title, 'Ask Equipment fund to also pay for Staff costs (covers CAD 2.00)');
});
