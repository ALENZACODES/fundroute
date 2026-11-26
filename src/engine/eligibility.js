import { inWindow } from './dates.js';

// Why can this pot not pay for this cost? An empty list means it can.
export function blockReasons(fund, cost) {
  const reasons = [];
  if (!fund.categories.includes(cost.category)) {
    reasons.push({
      code: 'category',
      text: `${fund.name} does not pay for ${cost.category} costs (it allows ${fund.categories.join(', ')}).`,
    });
  }
  if (cost.date < fund.start) {
    reasons.push({ code: 'before', text: `${cost.label} is planned for ${cost.date}, before ${fund.name} opens on ${fund.start}.` });
  } else if (!inWindow(cost.date, fund.start, fund.end)) {
    reasons.push({ code: 'after', text: `${cost.label} is planned for ${cost.date}, after ${fund.name} closes on ${fund.end}.` });
  }
  return reasons;
}

export function isEligible(fund, cost) {
  return blockReasons(fund, cost).length === 0;
}
