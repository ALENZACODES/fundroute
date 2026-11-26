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

// An ISO instant, shown in the viewer's local time with a zone name, for example
// "Dec 1, 2026, 10:04 EST" for a Toronto user. A saved UTC instant is not shown
// as a bare clock with the zone stripped.
export function friendlyDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso || '');
  const zone = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
    .formatToParts(d)
    .find((p) => p.type === 'timeZoneName')?.value || '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}, ${hh}:${mm}${zone ? ` ${zone}` : ''}`;
}
