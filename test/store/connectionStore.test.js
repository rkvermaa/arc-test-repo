const test = require('node:test');
const assert = require('node:assert/strict');
const { createConnectionStore } = require('../../src/store/connectionStore');

const CONN = { baseUrl: 'https://acme.atlassian.net', email: 'a@acme.io', apiToken: 'tok', connectedBy: 'u1' };

test('no connection before one is saved', () => {
  const store = createConnectionStore();
  assert.equal(store.hasConnection('w1'), false);
  assert.equal(store.getConnection('w1'), null);
});

test('saved connection is persisted and retrievable per workspace', () => {
  const store = createConnectionStore();
  store.saveConnection('w1', CONN);
  assert.equal(store.hasConnection('w1'), true);
  assert.deepEqual(store.getConnection('w1'), CONN);
  assert.equal(store.hasConnection('w2'), false);
  assert.equal(store.getConnection('w2'), null);
});

test('saving again for a workspace overwrites the prior connection', () => {
  const store = createConnectionStore();
  store.saveConnection('w1', CONN);
  const next = { ...CONN, apiToken: 'tok2' };
  store.saveConnection('w1', next);
  assert.deepEqual(store.getConnection('w1'), next);
});

test('removing a connection clears it', () => {
  const store = createConnectionStore();
  store.saveConnection('w1', CONN);
  store.removeConnection('w1');
  assert.equal(store.hasConnection('w1'), false);
  assert.equal(store.getConnection('w1'), null);
});
