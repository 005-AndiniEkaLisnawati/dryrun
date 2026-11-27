import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { validateRegister } = await load('04-validate-form');

const valid = { name: 'Rina', email: 'rina@mail.com', password: 'Rahasia123', confirmPassword: 'Rahasia123' };

test('data valid → {}', () => {
  assert.deepEqual(validateRegister(valid), {});
});

test('name kosong / spasi', () => {
  assert.equal(validateRegister({ ...valid, name: '   ' }).name, 'Name is required');
});

test('email', () => {
  assert.equal(validateRegister({ ...valid, email: '' }).email, 'Email is required');
  for (const e of ['rina', 'rina@mail', 'an din@mail.com', '@mail.com'])
    assert.equal(validateRegister({ ...valid, email: e }).email, 'Invalid email', e);
});

test('password', () => {
  assert.equal(validateRegister({ ...valid, password: 'Ab1', confirmPassword: 'Ab1' }).password,
    'Password must be at least 8 characters');
  assert.equal(validateRegister({ ...valid, password: 'rahasia123', confirmPassword: 'rahasia123' }).password,
    'Password must contain an uppercase letter and a number');
  assert.equal(validateRegister({ ...valid, password: 'RahasiaSekali', confirmPassword: 'RahasiaSekali' }).password,
    'Password must contain an uppercase letter and a number');
});

test('confirm password', () => {
  assert.deepEqual(validateRegister({ ...valid, confirmPassword: 'Beda12345' }),
    { confirmPassword: 'Passwords do not match' });
});
