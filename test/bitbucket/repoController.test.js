const test = require('node:test');
const assert = require('node:assert/strict');
const { disconnectRepo, replaceRepo } = require('../../src/bitbucket/repoController');
const { ForbiddenError } = require('../../src/bitbucket/connectController');
const { createRepoStore } = require('../../src/store/repoStore');

const admin = { id: 'u1', role: 'admin' };
const member = { id: 'u2', role: 'member' };

function storeWithRepo() {
  const repoStore = createRepoStore();
  repoStore.connectRepo('p1', { workspace: 'acme', repoSlug: 'web' });
  return repoStore;
}

// AC2: admin confirms disconnect -> repo no longer associated with the project
test('disconnectRepo lets an admin remove the connected repo', () => {
  const repoStore = storeWithRepo();
  const result = disconnectRepo(admin, { projectId: 'p1', repoStore });
  assert.equal(result.connectedRepo, null);
  assert.equal(repoStore.hasRepo('p1'), false);
});

// AC5: non-admin cannot disconnect
test('disconnectRepo forbids a non-admin', () => {
  const repoStore = storeWithRepo();
  assert.throws(() => disconnectRepo(member, { projectId: 'p1', repoStore }), ForbiddenError);
  assert.equal(repoStore.hasRepo('p1'), true);
});

// AC3: admin selects a new repo -> project associated with the newly selected repo
test('replaceRepo swaps in the newly selected repo for an admin', () => {
  const repoStore = storeWithRepo();
  const result = replaceRepo(admin, {
    projectId: 'p1',
    repo: { workspace: 'acme', repoSlug: 'api' },
    repoStore,
  });
  assert.deepEqual(result.connectedRepo, { workspace: 'acme', repoSlug: 'api', fullName: 'acme/api' });
  assert.deepEqual(repoStore.getRepo('p1'), { workspace: 'acme', repoSlug: 'api', fullName: 'acme/api' });
});

// AC5: non-admin cannot replace
test('replaceRepo forbids a non-admin', () => {
  const repoStore = storeWithRepo();
  assert.throws(
    () => replaceRepo(member, { projectId: 'p1', repo: { workspace: 'acme', repoSlug: 'api' }, repoStore }),
    ForbiddenError,
  );
  assert.deepEqual(repoStore.getRepo('p1'), { workspace: 'acme', repoSlug: 'web', fullName: 'acme/web' });
});

// input validation at the trust boundary: a bogus repo selection is rejected and nothing changes
test('replaceRepo rejects a selection missing workspace or repoSlug', () => {
  const repoStore = storeWithRepo();
  assert.throws(() => replaceRepo(admin, { projectId: 'p1', repo: { workspace: 'acme' }, repoStore }), TypeError);
  assert.throws(() => replaceRepo(admin, { projectId: 'p1', repo: {}, repoStore }), TypeError);
  assert.throws(() => replaceRepo(admin, { projectId: 'p1', repo: null, repoStore }), TypeError);
  // the existing connection is left untouched
  assert.deepEqual(repoStore.getRepo('p1'), { workspace: 'acme', repoSlug: 'web', fullName: 'acme/web' });
});
