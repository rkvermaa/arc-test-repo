/**
 * In-memory session store. Sessions are keyed by an opaque, unguessable id
 * that is handed to the client as a cookie and echoed back on later requests.
 * A real datastore (Redis, etc.) would slot in behind this same interface.
 */
const crypto = require("node:crypto");

const sessions = new Map();

function createSession(userId, data = {}) {
  const sid = crypto.randomBytes(32).toString("hex");
  sessions.set(sid, { userId, ...data });
  return sid;
}

function getSession(sid) {
  if (typeof sid !== "string") {
    return null;
  }
  return sessions.get(sid) || null;
}

function resetSessions() {
  sessions.clear();
}

module.exports = { createSession, getSession, resetSessions };
