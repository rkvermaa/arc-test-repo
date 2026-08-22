/**
 * In-memory session store. Sessions are keyed by an opaque, random token
 * generated with node:crypto. No expiry/refresh (explicitly out of scope).
 */
const crypto = require("node:crypto");

const sessions = new Map();

function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { userId });
  return token;
}

function getSession(token) {
  if (typeof token !== "string" || token.length === 0) return null;
  return sessions.get(token) || null;
}

module.exports = { createSession, getSession };
