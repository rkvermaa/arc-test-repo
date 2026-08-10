const test = require('node:test');
const assert = require('node:assert/strict');
const { createSessionStore } = require('../../src/store/sessionStore');

test('create returns an opaque session id resolving back to the user', () => {
  const store = createSessionStore();
  const id = store.create('u1');
  assert.equal(typeof id, 'string');
  assert.ok(id.length > 0);
  assert.equal(store.get(id), 'u1');
});

test('two create calls yield distinct ids', () => {
  const store = createSessionStore();
  assert.notEqual(store.create('u1'), store.create('u1'));
});

test('get on an unknown id returns null', () => {
  const store = createSessionStore();
  assert.equal(store.get('unknown'), null);
});

test('destroy invalidates a session', () => {
  const store = createSessionStore();
  const id = store.create('u1');
  store.destroy(id);
  assert.equal(store.get(id), null);
});
