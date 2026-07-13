/**
 * In-memory registered-user lookup. Emails are normalized to lower case so
 * lookups are case-insensitive. A real datastore would slot in behind this
 * same interface (findByEmail / seedUser / resetStore).
 */
const { hashPassword } = require("./passwords.js");

const usersByEmail = new Map();

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function seedUser(email, password) {
  const normalized = normalizeEmail(email);
  const user = { id: `user-${usersByEmail.size + 1}`, email: normalized, passwordHash: hashPassword(password) };
  usersByEmail.set(normalized, user);
  return user;
}

function findByEmail(email) {
  return usersByEmail.get(normalizeEmail(email)) || null;
}

function resetStore() {
  usersByEmail.clear();
}

module.exports = { seedUser, findByEmail, resetStore };
