/**
 * In-memory store of registered, verified users. Seeded so the acceptance
 * criteria have the "registered, verified user" precondition they assume.
 * Email lookup is case-insensitive (AC6): emails are stored normalized to
 * lowercase and lookups normalize the input the same way.
 */
const { hashPassword } = require("./passwords.js");

function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

const users = [
  {
    id: "user-1",
    email: normalizeEmail("user@example.com"),
    passwordHash: hashPassword("Correct-Password-1"),
    verified: true,
  },
];

function findByEmail(email) {
  const normalized = normalizeEmail(email);
  return users.find((u) => u.email === normalized) || null;
}

module.exports = { findByEmail, normalizeEmail };
