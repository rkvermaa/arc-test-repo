const crypto = require('node:crypto');

/** In-memory session store mapping an opaque session id to a user id. */
function createSessionStore() {
  const userBySession = new Map();
  return {
    create(userId) {
      const sessionId = crypto.randomBytes(16).toString('hex');
      userBySession.set(sessionId, userId);
      return sessionId;
    },
    get(sessionId) {
      return userBySession.has(sessionId) ? userBySession.get(sessionId) : null;
    },
    destroy(sessionId) {
      userBySession.delete(sessionId);
    },
  };
}

module.exports = { createSessionStore };
