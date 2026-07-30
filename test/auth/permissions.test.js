const test = require('node:test');
const assert = require('node:assert/strict');
const { isProjectAdmin } = require('../../src/auth/permissions');

test('admin user is a project admin', () => {
  assert.equal(isProjectAdmin({ id: 'u1', role: 'admin' }), true);
});

test('member user is not a project admin', () => {
  assert.equal(isProjectAdmin({ id: 'u2', role: 'member' }), false);
});

test('missing user is not a project admin', () => {
  assert.equal(isProjectAdmin(null), false);
  assert.equal(isProjectAdmin(undefined), false);
});
