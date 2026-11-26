// Money is kept in integer cents so no rounding can creep into an allocation.

export const MAX_CENTS = 100_000_000_000; // one billion dollars, far above any project budget here

export function parseMoney(input) {
  if (input === null || input === undefined || String(input).trim() === '') {
    return { ok: false, error: 'Enter an amount.' };
  }
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return { ok: false, error: 'Enter an amount like 12000 or 12,000.50.' };
    input = input.toFixed(2);
  }
  const s = String(input).trim().replace(/^CAD\s*/i, '').replace(/^\$/, '').replace(/[,\s]/g, '');
  if (s.startsWith('-')) return { ok: false, error: 'Amounts must be more than zero.' };
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return { ok: false, error: 'Enter an amount like 12000 or 12,000.50.' };
  const [whole, frac = ''] = s.split('.');
  const cents = Number(whole) * 100 + Number((frac + '00').slice(0, 2));
  if (!Number.isSafeInteger(cents) || cents > MAX_CENTS) return { ok: false, error: 'That amount is too large.' };
  if (cents === 0) return { ok: false, error: 'Amounts must be more than zero.' };
  return { ok: true, cents };
}

function group(n) {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  return `${sign}CAD ${group(Math.floor(abs / 100))}.${String(abs % 100).padStart(2, '0')}`;
}

// For text fields: 1200000 -> "12000.00"
export function centsToInput(cents) {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}
