import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './_load.js';
const { buildTree } = await load('06-build-tree');

test('membangun tree bertingkat', () => {
  const items = [
    { id: 1, parentId: null, label: 'Dashboard' },
    { id: 2, parentId: null, label: 'Master Data' },
    { id: 3, parentId: 2, label: 'Users' },
    { id: 4, parentId: 2, label: 'Roles' },
    { id: 5, parentId: 4, label: 'Permissions' },
  ];
  assert.deepEqual(buildTree(items), [
    { id: 1, label: 'Dashboard', children: [] },
    { id: 2, label: 'Master Data', children: [
      { id: 3, label: 'Users', children: [] },
      { id: 4, label: 'Roles', children: [{ id: 5, label: 'Permissions', children: [] }] },
    ] },
  ]);
});

test('child muncul sebelum parent di input & parent hilang', () => {
  const items = [
    { id: 3, parentId: 1, label: 'Child' },
    { id: 1, parentId: null, label: 'Root' },
    { id: 9, parentId: 404, label: 'Orphan' },
  ];
  assert.deepEqual(buildTree(items), [
    { id: 1, label: 'Root', children: [{ id: 3, label: 'Child', children: [] }] },
    { id: 9, label: 'Orphan', children: [] },
  ]);
});

test('list kosong', () => assert.deepEqual(buildTree([]), []));
