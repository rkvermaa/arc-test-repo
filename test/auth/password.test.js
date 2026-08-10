const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword } = require('../../src/auth/password');

test('hashPassword returns a non-empty string that is not the plaintext', () => {
  const hash = hashPassword('s3cret');
  assert.equal(typeof hash, 'string');
  assert.ok(hash.length > 0);
  assert.notEqual(hash, 's3cret');
});

test('two hashes of the same password differ (random per-hash salt)', () => {
  assert.notEqual(hashPassword('s3cret'), hashPassword('s3cret'));
});

test('verifyPassword accepts the correct password', () => {
  const hash = hashPassword('s3cret');
  assert.equal(verifyPassword('s3cret', hash), true);
});

test('verifyPassword rejects the wrong password', () => {
  const hash = hashPassword('s3cret');
  assert.equal(verifyPassword('wrong', hash), false);
});

test('verifyPassword returns false on malformed stored value instead of throwing', () => {
  assert.equal(verifyPassword('anything', 'garbage-not-a-hash'), false);
  assert.equal(verifyPassword('anything', ''), false);
  assert.equal(verifyPassword('anything', undefined), false);
});

test('verifyPassword returns false on a non-string plaintext instead of throwing', () => {
  const hash = hashPassword('s3cret');
  assert.equal(verifyPassword(undefined, hash), false);
  assert.equal(verifyPassword(null, hash), false);
  assert.equal(verifyPassword(123, hash), false);
});
