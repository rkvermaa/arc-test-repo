const test = require('node:test');
const assert = require('node:assert/strict');
const { getProjectSettings } = require('../../src/settings/projectSettings');
const { createTokenStore } = require('../../src/store/tokenStore');

test('admin with no linked account sees the Connect Bitbucket action', () => {
  const view = getProjectSettings({ id: 'u1', role: 'admin' }, createTokenStore());
  assert.deepEqual(view.connectBitbucketAction, {
    id: 'connect-bitbucket',
    label: 'Connect Bitbucket',
    href: '/settings/bitbucket/connect',
  });
});

test('admin with a linked account does not see the action', () => {
  const store = createTokenStore();
  store.saveTokens('u1', { accessToken: 'a', refreshToken: 'r' });
  const view = getProjectSettings({ id: 'u1', role: 'admin' }, store);
  assert.equal(view.connectBitbucketAction, null);
});

test('non-admin never sees the action', () => {
  const view = getProjectSettings({ id: 'u2', role: 'member' }, createTokenStore());
  assert.equal(view.connectBitbucketAction, null);
});
