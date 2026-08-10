const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { createResetTokenStore, hashResetToken } = require('../../src/store/resetTokenStore');

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

test('no record stored for a user before save', () => {
  const store = createResetTokenStore();
  assert.equal(store.get('u1'), null);
});

test('tokens are stored hashed at rest with an issuance timestamp', () => {
  const store = createResetTokenStore();
  const before = Date.now();
  store.save('u1', 'tok-1');
  const record = store.get('u1');
  assert.equal(record.tokenHash, sha256('tok-1'));
  assert.equal(hashResetToken('tok-1'), sha256('tok-1'));
  assert.ok(record.createdAt >= before && record.createdAt <= Date.now(), 'createdAt stamps issuance time');
  assert.deepEqual(Object.keys(record).sort(), ['createdAt', 'tokenHash'], 'plaintext token is never stored');
  assert.equal(store.get('u2'), null);
});

test('saving again for a user overwrites the prior record', () => {
  const store = createResetTokenStore();
  store.save('u1', 'tok-1');
  store.save('u1', 'tok-2');
  assert.equal(store.get('u1').tokenHash, sha256('tok-2'));
});
