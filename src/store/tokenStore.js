/** In-memory token store keyed by user id. Same interface a DB adapter would expose. */
function createTokenStore() {
  const tokensByUser = new Map();
  return {
    saveTokens(userId, { accessToken, refreshToken }) {
      const record = { accessToken, refreshToken };
      tokensByUser.set(userId, record);
      return record;
    },
    getTokens(userId) {
      return tokensByUser.get(userId) || null;
    },
    hasBitbucketAccount(userId) {
      return tokensByUser.has(userId);
    },
  };
}

module.exports = { createTokenStore };
