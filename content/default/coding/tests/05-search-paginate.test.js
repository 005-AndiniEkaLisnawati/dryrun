import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { queryProducts } = await load('05-search-paginate');

const products = [
  { id: 1, name: 'Laptop', price: 15000000 },
  { id: 2, name: 'mouse', price: 150000 },
  { id: 3, name: 'Keyboard', price: 500000 },
  { id: 4, name: 'Monitor', price: 2500000 },
  { id: 5, name: 'Mousepad', price: 50000 },
];

test('default: sort nama asc', () => {
  const r = queryProducts(products);
  assert.deepEqual(r.data.map(p => p.id), [3, 1, 4, 2, 5]);
  assert.equal(r.totalItems, 5);
  assert.equal(r.totalPages, 1);
});

test('search tidak case-sensitive + trim', () => {
  assert.deepEqual(queryProducts(products, { search: '  MOUSE ' }).data.map(p => p.id), [2, 5]);
});

test('sort price desc + pagination', () => {
  const r = queryProducts(products, { sortBy: 'price', order: 'desc', page: 2, perPage: 2 });
  assert.deepEqual(r.data.map(p => p.id), [3, 2]);
  assert.equal(r.totalPages, 3);
});

test('page di-clamp', () => {
  assert.equal(queryProducts(products, { page: 99, perPage: 2 }).page, 3);
  assert.equal(queryProducts(products, { page: 0 }).page, 1);
  const empty = queryProducts(products, { search: 'xyz' });
  assert.deepEqual(empty, { data: [], page: 1, totalPages: 1, totalItems: 0 });
});

test('tidak mutasi input', () => {
  const before = products.map(p => p.id);
  queryProducts(products, { sortBy: 'price' });
  assert.deepEqual(products.map(p => p.id), before);
});
