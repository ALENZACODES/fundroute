// Dates are plain calendar dates, written YYYY-MM-DD, so string order is date order.

export function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

export function inWindow(date, start, end) {
  return date >= start && date <= end;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 2027-03-15 becomes "Mar 15, 2027". Anything that is not a plain date is returned as it came.
export function friendlyDate(s) {
  if (!isDate(s)) return s || '';
  const [y, m, d] = s.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

// "2026-12-01T15:04:00.000Z" becomes "Dec 1, 2026, 15:04 UTC".
export function friendlyDateTime(iso) {
  const day = String(iso || '').slice(0, 10);
  if (!isDate(day)) return String(iso || '');
  return `${friendlyDate(day)}, ${String(iso).slice(11, 16)} UTC`;
}
