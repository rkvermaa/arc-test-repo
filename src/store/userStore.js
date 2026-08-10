/** Normalize an email so lookups are case- and whitespace-insensitive. */
function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

/** In-memory user store keyed by normalized email. Same interface a DB adapter would expose. */
function createUserStore() {
  const usersByEmail = new Map();
  return {
    addUser(record) {
      usersByEmail.set(normalizeEmail(record.email), record);
      return record;
    },
    findByEmail(email) {
      return usersByEmail.get(normalizeEmail(email)) || null;
    },
  };
}

module.exports = { createUserStore };
