const crypto = require('node:crypto');

const KEY_LENGTH = 64;

/** In-memory user credential store keyed by user id. Same interface a DB adapter would expose. */
function createUserStore() {
  const usersById = new Map();
  return {
    setPassword(userId, password) {
      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = crypto.scryptSync(password, salt, KEY_LENGTH).toString('hex');
      usersById.set(userId, { passwordHash, salt });
    },
    verifyPassword(userId, password) {
      const record = usersById.get(userId);
      if (!record) {
        return false;
      }
      const candidate = crypto.scryptSync(password, record.salt, KEY_LENGTH);
      return crypto.timingSafeEqual(candidate, Buffer.from(record.passwordHash, 'hex'));
    },
    getUser(userId) {
      return usersById.get(userId) || null;
    },
  };
}

module.exports = { createUserStore };
