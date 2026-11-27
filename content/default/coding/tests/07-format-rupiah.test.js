import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { formatRupiah } = await load('07-format-rupiah');

test('format dasar', () => {
  assert.equal(formatRupiah(1500000), 'Rp 1.500.000');
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(999), 'Rp 999');
  assert.equal(formatRupiah(1000), 'Rp 1.000');
  assert.equal(formatRupiah(123456789), 'Rp 123.456.789');
});

test('negatif & pembulatan', () => {
  assert.equal(formatRupiah(-25000), '-Rp 25.000');
  assert.equal(formatRupiah(999.6), 'Rp 1.000');
  assert.equal(formatRupiah(-0.4), 'Rp 0');
});

test('input tidak valid', () => {
  for (const bad of [NaN, Infinity, '123', null, undefined])
    assert.throws(() => formatRupiah(bad), TypeError);
});
