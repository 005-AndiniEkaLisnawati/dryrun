import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { fetchJson, ApiError } = await load('03-fetch-json');

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const ok = body => ({ ok: true, status: 200, json: async () => body });
const fail = status => ({ ok: false, status, json: async () => ({}) });
function mockFetch(responses) {
  let calls = 0;
  globalThis.fetch = async () => {
    const r = responses[calls++];
    if (r instanceof Error) throw r;
    return r;
  };
  return () => calls;
}

test('sukses mengembalikan JSON', async () => {
  mockFetch([ok({ id: 1 })]);
  assert.deepEqual(await fetchJson('/api/x'), { id: 1 });
});

test('4xx tidak di-retry dan melempar ApiError', async () => {
  const calls = mockFetch([fail(404), ok({})]);
  await assert.rejects(fetchJson('/api/x', { retries: 3 }), err =>
    err instanceof ApiError && err.status === 404 && err.message === 'HTTP 404');
  assert.equal(calls(), 1);
});

test('5xx di-retry lalu sukses', async () => {
  const calls = mockFetch([fail(500), fail(503), ok({ done: true })]);
  assert.deepEqual(await fetchJson('/api/x', { retries: 2 }), { done: true });
  assert.equal(calls(), 3);
});

test('network error di-retry, gagal terus → lempar error asli', async () => {
  const netErr = new TypeError('Failed to fetch');
  const calls = mockFetch([netErr, netErr]);
  await assert.rejects(fetchJson('/api/x', { retries: 1 }), netErr);
  assert.equal(calls(), 2);
});

test('5xx habis retry → ApiError', async () => {
  mockFetch([fail(500), fail(502)]);
  await assert.rejects(fetchJson('/api/x', { retries: 1 }), err => err.status === 502);
});
