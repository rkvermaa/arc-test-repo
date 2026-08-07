const test = require('node:test');
const assert = require('node:assert/strict');
const { getProjectSettings } = require('../../src/settings/projectSettings');
const { disconnectRepo, replaceRepo } = require('../../src/bitbucket/repoController');
const { createTokenStore } = require('../../src/store/tokenStore');
const { createRepoStore } = require('../../src/store/repoStore');

const admin = { id: 'u1', role: 'admin' };
const member = { id: 'u2', role: 'member' };

function repoStoreWith(projectId) {
  const repoStore = createRepoStore();
  if (projectId) {
    repoStore.connectRepo(projectId, { workspace: 'acme', repoSlug: 'web' });
  }
  return repoStore;
}

test('admin with no linked account sees the Connect Bitbucket action', () => {
  const view = getProjectSettings(admin, { tokenStore: createTokenStore() });
  assert.deepEqual(view.connectBitbucketAction, {
    id: 'connect-bitbucket',
    label: 'Connect Bitbucket',
    href: '/settings/bitbucket/connect',
  });
});

test('admin with a linked account does not see the action', () => {
  const store = createTokenStore();
  store.saveTokens('u1', { accessToken: 'a', refreshToken: 'r' });
  const view = getProjectSettings(admin, { tokenStore: store });
  assert.equal(view.connectBitbucketAction, null);
});

test('non-admin never sees the action', () => {
  const view = getProjectSettings(member, { tokenStore: createTokenStore() });
  assert.equal(view.connectBitbucketAction, null);
});

// AC1: admin + connected repo -> repo displayed with disconnect + replace options
test('admin sees the connected repo with disconnect and replace actions', () => {
  const view = getProjectSettings(admin, {
    tokenStore: createTokenStore(),
    repoStore: repoStoreWith('p1'),
    projectId: 'p1',
  });
  assert.deepEqual(view.connectedRepo, { workspace: 'acme', repoSlug: 'web', fullName: 'acme/web' });
  assert.deepEqual(view.repoActions, [
    { id: 'disconnect-bitbucket-repo', label: 'Disconnect' },
    { id: 'replace-bitbucket-repo', label: 'Replace' },
  ]);
});

// AC4: admin + no connected repo -> no repo, no disconnect/replace actions
test('admin with no connected repo gets no repo actions', () => {
  const view = getProjectSettings(admin, {
    tokenStore: createTokenStore(),
    repoStore: repoStoreWith(null),
    projectId: 'p1',
  });
  assert.equal(view.connectedRepo, null);
  assert.deepEqual(view.repoActions, []);
});

// AC4: non-admin member -> repo may be shown but disconnect/replace controls are not available
test('non-admin member sees the connected repo but no repo actions', () => {
  const view = getProjectSettings(member, {
    tokenStore: createTokenStore(),
    repoStore: repoStoreWith('p1'),
    projectId: 'p1',
  });
  assert.deepEqual(view.connectedRepo, { workspace: 'acme', repoSlug: 'web', fullName: 'acme/web' });
  assert.deepEqual(view.repoActions, []);
});

// AC2: after an admin confirms the disconnection, the settings page reflects that no repo is connected
test('settings page reflects no connected repo after an admin disconnects', () => {
  const tokenStore = createTokenStore();
  const repoStore = repoStoreWith('p1');

  disconnectRepo(admin, { projectId: 'p1', repoStore });

  const view = getProjectSettings(admin, { tokenStore, repoStore, projectId: 'p1' });
  assert.equal(view.connectedRepo, null);
  assert.deepEqual(view.repoActions, []);
});

// AC3: after an admin confirms a replacement, the settings page displays the newly connected repo
test('settings page displays the newly connected repo after an admin replaces it', () => {
  const tokenStore = createTokenStore();
  const repoStore = repoStoreWith('p1');

  replaceRepo(admin, { projectId: 'p1', repo: { workspace: 'acme', repoSlug: 'api' }, repoStore });

  const view = getProjectSettings(admin, { tokenStore, repoStore, projectId: 'p1' });
  assert.deepEqual(view.connectedRepo, { workspace: 'acme', repoSlug: 'api', fullName: 'acme/api' });
  assert.deepEqual(view.repoActions, [
    { id: 'disconnect-bitbucket-repo', label: 'Disconnect' },
    { id: 'replace-bitbucket-repo', label: 'Replace' },
  ]);
});
