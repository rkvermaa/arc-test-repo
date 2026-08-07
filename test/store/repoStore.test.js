const test = require('node:test');
const assert = require('node:assert/strict');
const { createRepoStore } = require('../../src/store/repoStore');

test('no repo is connected before one is saved', () => {
  const store = createRepoStore();
  assert.equal(store.hasRepo('p1'), false);
  assert.equal(store.getRepo('p1'), null);
});

test('connecting a repo persists it per project with a derived fullName', () => {
  const store = createRepoStore();
  const saved = store.connectRepo('p1', { workspace: 'acme', repoSlug: 'web' });
  assert.deepEqual(saved, { workspace: 'acme', repoSlug: 'web', fullName: 'acme/web' });
  assert.equal(store.hasRepo('p1'), true);
  assert.deepEqual(store.getRepo('p1'), { workspace: 'acme', repoSlug: 'web', fullName: 'acme/web' });
  // scoped to the project it was connected against
  assert.equal(store.hasRepo('p2'), false);
});

test('disconnecting a repo removes the association for that project', () => {
  const store = createRepoStore();
  store.connectRepo('p1', { workspace: 'acme', repoSlug: 'web' });
  store.disconnectRepo('p1');
  assert.equal(store.hasRepo('p1'), false);
  assert.equal(store.getRepo('p1'), null);
});

test('connecting again for a project swaps in the new repo', () => {
  const store = createRepoStore();
  store.connectRepo('p1', { workspace: 'acme', repoSlug: 'web' });
  store.connectRepo('p1', { workspace: 'acme', repoSlug: 'api' });
  assert.deepEqual(store.getRepo('p1'), { workspace: 'acme', repoSlug: 'api', fullName: 'acme/api' });
});
