const test = require('node:test');
const assert = require('node:assert/strict');
const {
  startConnect,
  handleCallback,
  ForbiddenError,
  PROJECT_SETTINGS_PATH,
} = require('../../src/bitbucket/connectController');
const { AUTHORIZE_URL } = require('../../src/bitbucket/oauth');
const { createStateStore } = require('../../src/store/stateStore');
const { createTokenStore } = require('../../src/store/tokenStore');

const CONFIG = {
  clientId: 'cid',
  clientSecret: 'test-placeholder-not-a-real-secret',
  redirectUri: 'https://app/settings/bitbucket/callback',
};

function fakeHttpClient() {
  return { async postForm() { return { access_token: 'AT', refresh_token: 'RT' }; } };
}

test('startConnect redirects an admin to the Bitbucket authorize URL and stores state', () => {
  const stateStore = createStateStore();
  const admin = { id: 'u1', role: 'admin' };
  const { redirectTo } = startConnect(admin, { config: CONFIG, stateStore });
  const url = new URL(redirectTo);
  assert.equal(`${url.origin}${url.pathname}`, AUTHORIZE_URL);
  const state = url.searchParams.get('state');
  assert.ok(state);
  // state was persisted against the initiating user (single-use consume returns the id)
  assert.equal(stateStore.consume(state), 'u1');
});

test('startConnect forbids a non-admin', () => {
  assert.throws(
    () => startConnect({ id: 'u2', role: 'member' }, { config: CONFIG, stateStore: createStateStore() }),
    ForbiddenError,
  );
});

test('handleCallback exchanges the code, persists tokens, and returns to settings', async () => {
  const stateStore = createStateStore();
  const tokenStore = createTokenStore();
  const admin = { id: 'u1', role: 'admin' };
  const { redirectTo } = startConnect(admin, { config: CONFIG, stateStore });
  const state = new URL(redirectTo).searchParams.get('state');

  const result = await handleCallback(
    admin,
    { code: 'the-code', state },
    { config: CONFIG, stateStore, tokenStore, httpClient: fakeHttpClient() },
  );

  assert.equal(result.redirectTo, PROJECT_SETTINGS_PATH);
  assert.equal(tokenStore.hasBitbucketAccount('u1'), true);
  assert.deepEqual(tokenStore.getTokens('u1'), { accessToken: 'AT', refreshToken: 'RT' });
});

test('handleCallback forbids a non-admin', async () => {
  await assert.rejects(
    handleCallback(
      { id: 'u2', role: 'member' },
      { code: 'c', state: 's' },
      { config: CONFIG, stateStore: createStateStore(), tokenStore: createTokenStore(), httpClient: fakeHttpClient() },
    ),
    ForbiddenError,
  );
});

test('handleCallback rejects an unknown or mismatched state', async () => {
  await assert.rejects(
    handleCallback(
      { id: 'u1', role: 'admin' },
      { code: 'c', state: 'never-issued' },
      { config: CONFIG, stateStore: createStateStore(), tokenStore: createTokenStore(), httpClient: fakeHttpClient() },
    ),
    ForbiddenError,
  );
});
