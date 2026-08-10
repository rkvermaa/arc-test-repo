const test = require('node:test');
const assert = require('node:assert/strict');
const { createUserStore } = require('../../src/store/userStore');

test('findByEmail returns null when no user is registered', () => {
  const store = createUserStore();
  assert.equal(store.findByEmail('nobody@example.com'), null);
});

test('an added user is found by email', () => {
  const store = createUserStore();
  store.addUser({ id: 'u1', email: 'ada@example.com' });
  assert.deepEqual(store.findByEmail('ada@example.com'), { id: 'u1', email: 'ada@example.com' });
});

test('lookup normalizes case and surrounding whitespace', () => {
  const store = createUserStore();
  store.addUser({ id: 'u1', email: 'Ada@Example.com' });
  assert.deepEqual(store.findByEmail('  ADA@example.COM  '), { id: 'u1', email: 'Ada@Example.com' });
});
