const test = require('node:test');
const assert = require('node:assert/strict');
const { createTokenStore } = require('../../src/store/tokenStore');

test('no account linked before tokens are saved', () => {
  const store = createTokenStore();
  assert.equal(store.hasBitbucketAccount('u1'), false);
  assert.equal(store.getTokens('u1'), null);
});

test('saved tokens are persisted and retrievable per user', () => {
  const store = createTokenStore();
  store.saveTokens('u1', { accessToken: 'a', refreshToken: 'r' });
  assert.equal(store.hasBitbucketAccount('u1'), true);
  assert.deepEqual(store.getTokens('u1'), { accessToken: 'a', refreshToken: 'r' });
  assert.equal(store.hasBitbucketAccount('u2'), false);
});

test('saving again for a user overwrites prior tokens', () => {
  const store = createTokenStore();
  store.saveTokens('u1', { accessToken: 'a', refreshToken: 'r' });
  store.saveTokens('u1', { accessToken: 'a2', refreshToken: 'r2' });
  assert.deepEqual(store.getTokens('u1'), { accessToken: 'a2', refreshToken: 'r2' });
});
