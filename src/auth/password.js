const crypto = require('node:crypto');

const KEY_LENGTH = 64;

/** Hash a plaintext password as `salt:derived` hex using scrypt with a random per-hash salt. */
function hashPassword(plain) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(plain, salt, KEY_LENGTH);
  return `${salt.toString('hex')}:${derived.toString('hex')}`;
}

/**
 * Verify a plaintext password against a stored `salt:derived` hash.
 * Returns false (never throws) on any malformed/mismatched stored value.
 */
function verifyPassword(plain, stored) {
  if (typeof plain !== 'string' || typeof stored !== 'string') {
    return false;
  }
  const [saltHex, derivedHex] = stored.split(':');
  if (!saltHex || !derivedHex) {
    return false;
  }
  const salt = Buffer.from(saltHex, 'hex');
  const expected = Buffer.from(derivedHex, 'hex');
  if (expected.length !== KEY_LENGTH) {
    return false;
  }
  const actual = crypto.scryptSync(plain, salt, KEY_LENGTH);
  return crypto.timingSafeEqual(actual, expected);
}

module.exports = { hashPassword, verifyPassword };
