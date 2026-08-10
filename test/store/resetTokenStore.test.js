const test = require('node:test');
const assert = require('node:assert/strict');
const { createResetTokenStore } = require('../../src/store/resetTokenStore');

test('no token stored for a user before save', () => {
  const store = createResetTokenStore();
  assert.equal(store.get('u1'), null);
});

test('a saved token is retrievable per user', () => {
  const store = createResetTokenStore();
  store.save('u1', 'tok-1');
  assert.equal(store.get('u1'), 'tok-1');
  assert.equal(store.get('u2'), null);
});

test('saving again for a user overwrites the prior token', () => {
  const store = createResetTokenStore();
  store.save('u1', 'tok-1');
  store.save('u1', 'tok-2');
  assert.equal(store.get('u1'), 'tok-2');
});
