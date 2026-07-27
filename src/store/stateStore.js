/** Single-use in-memory store binding an OAuth `state` value to the initiating user. */
function createStateStore() {
  const userByState = new Map();
  return {
    save(state, userId) {
      userByState.set(state, userId);
    },
    consume(state) {
      if (!userByState.has(state)) {
        return null;
      }
      const userId = userByState.get(state);
      userByState.delete(state);
      return userId;
    },
  };
}

module.exports = { createStateStore };
