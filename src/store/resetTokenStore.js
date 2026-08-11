const crypto = require('node:crypto');

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

/**
 * In-memory password-reset token store. Same interface a DB adapter would expose.
 * Consumed tokens are kept (flagged `used`) so a reuse attempt is distinguishable
 * from a never-issued token.
 */
function createResetTokenStore() {
  const recordsByToken = new Map();
  return {
    issue(userId, issuedAt) {
      const token = crypto.randomBytes(32).toString('hex');
      recordsByToken.set(token, { userId, issuedAt, used: false });
      return token;
    },
    check(token, now) {
      const record = recordsByToken.get(token);
      if (!record) {
        return { status: 'unknown' };
      }
      if (now > record.issuedAt + RESET_TOKEN_TTL_MS) {
        return { status: 'expired' };
      }
      if (record.used) {
        return { status: 'used' };
      }
      return { status: 'valid', userId: record.userId };
    },
    consume(token) {
      const record = recordsByToken.get(token);
      if (record) {
        record.used = true;
      }
    },
  };
}

module.exports = { createResetTokenStore, RESET_TOKEN_TTL_MS };
