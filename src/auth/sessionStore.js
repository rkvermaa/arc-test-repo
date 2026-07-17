/**
 * In-memory session store. Sessions are opaque random tokens mapped to a userId.
 * No expiry/refresh - out of scope for this story.
 */
const crypto = require("node:crypto");

const sessions = new Map();

/** Create a session for a user and return its opaque token. */
function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { userId });
  return token;
}

/** Look up a session by token. Returns { userId } or null. */
function getSession(token) {
  if (typeof token !== "string") {
    return null;
  }
  return sessions.get(token) || null;
}

module.exports = { createSession, getSession };
