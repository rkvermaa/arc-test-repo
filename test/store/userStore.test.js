const test = require('node:test');
const assert = require('node:assert/strict');
const { createUserStore } = require('../../src/store/userStore');

test('setPassword then verifyPassword with the same password is true', () => {
  const store = createUserStore();
  store.setPassword('u1', 'correct horse battery');
  assert.equal(store.verifyPassword('u1', 'correct horse battery'), true);
});

test('verifyPassword is false for a wrong password and for an unknown user', () => {
  const store = createUserStore();
  store.setPassword('u1', 'correct horse battery');
  assert.equal(store.verifyPassword('u1', 'wrong password'), false);
  assert.equal(store.verifyPassword('nobody', 'correct horse battery'), false);
});

test('setting a new password invalidates the old one', () => {
  const store = createUserStore();
  store.setPassword('u1', 'old password');
  store.setPassword('u1', 'new password');
  assert.equal(store.verifyPassword('u1', 'old password'), false);
  assert.equal(store.verifyPassword('u1', 'new password'), true);
});

test('the stored record holds only hash and salt, never the plaintext', () => {
  const store = createUserStore();
  store.setPassword('u1', 'super secret pw');
  const record = store.getUser('u1');
  assert.deepEqual(Object.keys(record).sort(), ['passwordHash', 'salt']);
  assert.ok(!record.passwordHash.includes('super secret pw'));
  assert.ok(!record.salt.includes('super secret pw'));
});
