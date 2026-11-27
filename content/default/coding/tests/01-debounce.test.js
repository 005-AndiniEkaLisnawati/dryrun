import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { debounce } = await load('01-debounce');

test('hanya memanggil sekali dengan argumen terakhir', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const fn = mock.fn();
  const d = debounce(fn, 300);
  d('a'); d('an'); d('and');
  mock.timers.tick(299);
  assert.equal(fn.mock.callCount(), 0);
  mock.timers.tick(1);
  assert.equal(fn.mock.callCount(), 1);
  assert.deepEqual(fn.mock.calls[0].arguments, ['and']);
  mock.timers.reset();
});

test('timer di-reset setiap panggilan', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const fn = mock.fn();
  const d = debounce(fn, 100);
  d(1); mock.timers.tick(80);
  d(2); mock.timers.tick(80);
  assert.equal(fn.mock.callCount(), 0);
  mock.timers.tick(20);
  assert.equal(fn.mock.callCount(), 1);
  mock.timers.reset();
});

test('cancel() membatalkan panggilan tertunda', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const fn = mock.fn();
  const d = debounce(fn, 100);
  d(1); d.cancel(); mock.timers.tick(200);
  assert.equal(fn.mock.callCount(), 0);
  mock.timers.reset();
});
