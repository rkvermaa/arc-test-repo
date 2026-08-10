const test = require('node:test');
const assert = require('node:assert/strict');
const { createUserStore } = require('../../src/store/userStore');

test('findByEmail on an empty store returns null', () => {
  const store = createUserStore();
  assert.equal(store.findByEmail('alice@example.com'), null);
});

test('a user added is retrievable by email', () => {
  const store = createUserStore();
  const record = { id: 'u1', email: 'alice@example.com', passwordHash: 'h' };
  store.addUser(record);
  assert.deepEqual(store.findByEmail('alice@example.com'), record);
});

test('lookup is case- and whitespace-insensitive on email', () => {
  const store = createUserStore();
  const record = { id: 'u1', email: 'alice@example.com', passwordHash: 'h' };
  store.addUser(record);
  assert.deepEqual(store.findByEmail('  Alice@Example.com  '), record);
});
