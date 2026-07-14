/**
 * In-memory session store. A session token is an opaque random string mapped to
 * the owning user's email. No expiry/refresh — out of scope for this story.
 */
const crypto = require("node:crypto");

const sessions = new Map();

function createSession(email) {
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, { email });
  return token;
}

function getSession(token) {
  return sessions.get(token) || null;
}

module.exports = { createSession, getSession };
