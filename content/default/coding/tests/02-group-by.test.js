import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { groupBy, summarizeOrders } = await load('02-group-by');

test('groupBy', () => {
  const users = [{ n: 'A', city: 'Jakarta' }, { n: 'B', city: 'Bandung' }, { n: 'C', city: 'Jakarta' }];
  assert.deepEqual(groupBy(users, u => u.city), {
    Jakarta: [users[0], users[2]],
    Bandung: [users[1]],
  });
  assert.deepEqual(groupBy([], x => x), {});
});

test('summarizeOrders', () => {
  const orders = [
    { customer: 'Rina', amount: 100 },
    { customer: 'Budi', amount: 50 },
    { customer: 'Rina', amount: 30 },
    { customer: 'Citra', amount: 200 },
  ];
  const copy = structuredClone(orders);
  assert.deepEqual(summarizeOrders(orders), [
    { customer: 'Citra', totalOrders: 1, totalAmount: 200 },
    { customer: 'Rina', totalOrders: 2, totalAmount: 130 },
    { customer: 'Budi', totalOrders: 1, totalAmount: 50 },
  ]);
  assert.deepEqual(orders, copy, 'orders tidak boleh dimutasi');
});
