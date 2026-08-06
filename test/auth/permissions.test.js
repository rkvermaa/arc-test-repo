const test = require('node:test');
const assert = require('node:assert/strict');
const { isProjectAdmin, isWorkspaceAdmin } = require('../../src/auth/permissions');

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

test('a user who admins a workspace is a workspace admin for that workspace only', () => {
  const user = { id: 'u1', workspaceRoles: { w1: 'admin', w2: 'member' } };
  assert.equal(isWorkspaceAdmin(user, 'w1'), true);
  // admin of w1 must NOT be treated as admin of w2 (no cross-tenant escalation)
  assert.equal(isWorkspaceAdmin(user, 'w2'), false);
  // no membership at all in w3
  assert.equal(isWorkspaceAdmin(user, 'w3'), false);
});

test('a non-admin workspace member is not a workspace admin', () => {
  assert.equal(isWorkspaceAdmin({ id: 'u2', workspaceRoles: { w1: 'member' } }, 'w1'), false);
});

test('a global role flag alone does not grant workspace-admin on an arbitrary workspace', () => {
  // legacy shape carrying only a global role must not authorize any specific workspace
  assert.equal(isWorkspaceAdmin({ id: 'u1', role: 'admin' }, 'w1'), false);
});

test('missing user, missing workspace, or missing memberships is not a workspace admin', () => {
  assert.equal(isWorkspaceAdmin(null, 'w1'), false);
  assert.equal(isWorkspaceAdmin(undefined, 'w1'), false);
  assert.equal(isWorkspaceAdmin({ id: 'u1', workspaceRoles: { w1: 'admin' } }, undefined), false);
  assert.equal(isWorkspaceAdmin({ id: 'u1' }, 'w1'), false);
});
