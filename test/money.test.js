import test from 'node:test';
import assert from 'node:assert/strict';
import { centsToInput, formatCents, parseMoney } from '../src/engine/money.js';

test('parses the ways people type amounts into exact cents', () => {
  assert.equal(parseMoney('12000').cents, 1_200_000);
  assert.equal(parseMoney('12,000.5').cents, 1_200_050);
  assert.equal(parseMoney('$1,234.56').cents, 123_456);
  assert.equal(parseMoney('CAD 0.01').cents, 1);
  assert.equal(parseMoney(19.99).cents, 1999);
  assert.equal(parseMoney(' 7 500 ').cents, 750_000);
});

test('rejects amounts that are not plain positive money', () => {
  for (const bad of ['', '  ', 'abc', '-5', '0', '0.00', '1.234', '1e5', '12..0', null, undefined, NaN, '999999999999']) {
    assert.equal(parseMoney(bad).ok, false, `should reject ${bad}`);
  }
});

test('formats cents with thousands separators and two decimals', () => {
  assert.equal(formatCents(1_200_050), 'CAD 12,000.50');
  assert.equal(formatCents(5), 'CAD 0.05');
  assert.equal(formatCents(-150_000), '-CAD 1,500.00');
  assert.equal(formatCents(100_000_000_00), 'CAD 100,000,000.00');
  assert.equal(centsToInput(1_200_050), '12000.50');
});

test('summing many odd amounts stays exact', () => {
  const parts = Array.from({ length: 1000 }, () => parseMoney('0.10').cents);
  assert.equal(parts.reduce((a, b) => a + b, 0), 10_000);
});
