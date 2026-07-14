/**
 * In-memory seed user store. Passwords are hashed with scrypt at seed time using
 * a per-user random salt; plaintext is never retained. Suitable for this sandbox —
 * no external database is available.
 */
const crypto = require("node:crypto");

const KEY_LENGTH = 64;

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, KEY_LENGTH);
}

function seedUser(email, password, status) {
  const salt = crypto.randomBytes(16);
  return { email, salt, hash: hashPassword(password, salt), status };
}

const users = [
  seedUser("alice@example.com", "Correct1!", "active"),
  seedUser("locked@example.com", "Correct1!", "locked"),
];

function findByEmail(email) {
  const normalized = String(email).trim().toLowerCase();
  return users.find((u) => u.email === normalized);
}

// Fixed dummy credentials used when the email is unknown, so the not-found path
// still runs a full scrypt hash + constant-time compare. This keeps unknown-email
// and wrong-password requests indistinguishable by timing, not just by response
// body (defeats account enumeration).
const DUMMY_SALT = crypto.randomBytes(16);
const DUMMY_HASH = hashPassword("timing-equalization-dummy", DUMMY_SALT);

function verifyPassword(user, password) {
  const salt = user ? user.salt : DUMMY_SALT;
  const expected = user ? user.hash : DUMMY_HASH;
  const candidate = hashPassword(password, salt);
  // Both buffers are KEY_LENGTH, so lengths always match — constant-time compare.
  const matches = crypto.timingSafeEqual(candidate, expected);
  // An unknown user never authenticates, but the work above already happened.
  return user ? matches : false;
}

module.exports = { findByEmail, verifyPassword };
