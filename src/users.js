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

function verifyPassword(user, password) {
  const candidate = hashPassword(password, user.salt);
  // Both buffers are KEY_LENGTH, so lengths always match — constant-time compare.
  return crypto.timingSafeEqual(candidate, user.hash);
}

module.exports = { findByEmail, verifyPassword };
