/**
 * In-memory Jira connection store keyed by workspace id. Exactly one connection per
 * workspace, resolvable by any board regardless of the requesting user. Same interface a
 * DB adapter would expose.
 */
function createConnectionStore() {
  const connectionsByWorkspace = new Map();
  return {
    saveConnection(workspaceId, connection) {
      connectionsByWorkspace.set(workspaceId, connection);
      return connection;
    },
    getConnection(workspaceId) {
      return connectionsByWorkspace.get(workspaceId) || null;
    },
    hasConnection(workspaceId) {
      return connectionsByWorkspace.has(workspaceId);
    },
    removeConnection(workspaceId) {
      connectionsByWorkspace.delete(workspaceId);
    },
  };
}

module.exports = { createConnectionStore };
