/**
 * Password hashing and verification using Node's built-in crypto (scrypt).
 * Stored format is "salt:hash", both hex-encoded. No external dependencies.
 */
const crypto = require("node:crypto");

const KEY_LENGTH = 64;

/** Hash a plaintext password with a fresh random salt. Returns "salt:hash". */
function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(plain, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

/** Constant-time verification of a plaintext password against a stored "salt:hash". */
function verifyPassword(plain, stored) {
  if (typeof stored !== "string" || !stored.includes(":")) {
    return false;
  }
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = crypto.scryptSync(plain, salt, KEY_LENGTH);
  // Length guard: timingSafeEqual throws if buffers differ in length.
  if (expected.length !== actual.length) {
    return false;
  }
  return crypto.timingSafeEqual(expected, actual);
}

module.exports = { hashPassword, verifyPassword };
