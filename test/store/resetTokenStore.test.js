const test = require('node:test');
const assert = require('node:assert/strict');
const { createResetTokenStore, RESET_TOKEN_TTL_MS } = require('../../src/store/resetTokenStore');

const T0 = 1_700_000_000_000;

test('RESET_TOKEN_TTL_MS is one hour', () => {
  assert.equal(RESET_TOKEN_TTL_MS, 3600000);
});

test('issue returns a non-empty random token, distinct per call', () => {
  const store = createResetTokenStore();
  const a = store.issue('u1', T0);
  const b = store.issue('u1', T0);
  assert.equal(typeof a, 'string');
  assert.ok(a.length > 0);
  assert.notEqual(a, b);
});

test('check on a fresh token reports valid with the owning user', () => {
  const store = createResetTokenStore();
  const token = store.issue('u1', T0);
  assert.deepEqual(store.check(token, T0), { status: 'valid', userId: 'u1' });
});

test('check on a never-issued token reports unknown', () => {
  const store = createResetTokenStore();
  assert.deepEqual(store.check('never-issued', T0), { status: 'unknown' });
});

test('check is valid at exactly the TTL boundary and expired one ms past it', () => {
  const store = createResetTokenStore();
  const token = store.issue('u1', T0);
  assert.deepEqual(store.check(token, T0 + RESET_TOKEN_TTL_MS), { status: 'valid', userId: 'u1' });
  assert.deepEqual(store.check(token, T0 + RESET_TOKEN_TTL_MS + 1), { status: 'expired' });
});

test('consume marks a token used; later checks report used, not unknown', () => {
  const store = createResetTokenStore();
  const token = store.issue('u1', T0);
  store.consume(token);
  assert.deepEqual(store.check(token, T0), { status: 'used' });
});
