/**
 * In-memory store of registered, verified users. Seeded at module load so the
 * acceptance criteria have a "registered, verified user" precondition to test
 * against. Email lookup is case-insensitive (AC6).
 */
const { hashPassword } = require("./passwords.js");

/** Normalize an email for storage and comparison: trim + lowercase. */
function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

// Seeded fixture user. Stored email is normalized; password is hashed.
const users = [
  {
    id: "user-1",
    email: normalizeEmail("user@example.com"),
    passwordHash: hashPassword("Correct-Password-1"),
    verified: true,
  },
];

/** Find a user by email, case-insensitively. Returns the user or null. */
function findByEmail(email) {
  if (typeof email !== "string") {
    return null;
  }
  const normalized = normalizeEmail(email);
  return users.find((u) => u.email === normalized) || null;
}

module.exports = { findByEmail, normalizeEmail };
