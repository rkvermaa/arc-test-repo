const test = require('node:test');
const assert = require('node:assert/strict');
const { createStateStore } = require('../../src/store/stateStore');

test('unknown state consumes to null', () => {
  const store = createStateStore();
  assert.equal(store.consume('nope'), null);
});

test('saved state consumes to its userId exactly once', () => {
  const store = createStateStore();
  store.save('s1', 'u1');
  assert.equal(store.consume('s1'), 'u1');
  assert.equal(store.consume('s1'), null);
});
