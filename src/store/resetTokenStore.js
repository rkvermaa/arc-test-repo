/** In-memory reset-token store keyed by user id. Same interface a DB adapter would expose. */
function createResetTokenStore() {
  const tokensByUser = new Map();
  return {
    save(userId, token) {
      tokensByUser.set(userId, token);
      return token;
    },
    get(userId) {
      return tokensByUser.get(userId) || null;
    },
  };
}

module.exports = { createResetTokenStore };
