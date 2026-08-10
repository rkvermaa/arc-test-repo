const crypto = require('node:crypto');

/** Hash applied to reset tokens at rest; the consume story compares against this. */
function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * In-memory reset-token store keyed by user id. Same interface a DB adapter would expose:
 * tokens are hashed at rest and stamped with issuance time so a leaked store never yields
 * usable links and the consume story can enforce expiry without a migration.
 */
function createResetTokenStore() {
  const recordsByUser = new Map();
  return {
    save(userId, token) {
      const record = { tokenHash: hashResetToken(token), createdAt: Date.now() };
      recordsByUser.set(userId, record);
      return record;
    },
    get(userId) {
      return recordsByUser.get(userId) || null;
    },
  };
}

module.exports = { createResetTokenStore, hashResetToken };
