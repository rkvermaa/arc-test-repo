/** In-memory user store keyed by normalized email. Same interface a DB adapter would expose. */
function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

function createUserStore() {
  const usersByEmail = new Map();
  return {
    addUser({ id, email }) {
      const record = { id, email };
      usersByEmail.set(normalizeEmail(email), record);
      return record;
    },
    findByEmail(email) {
      return usersByEmail.get(normalizeEmail(email)) || null;
    },
  };
}

module.exports = { createUserStore, normalizeEmail };
