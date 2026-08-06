const { isWorkspaceAdmin } = require('../auth/permissions');
const { verifyCredentials } = require('./client');

/** Raised when a caller is not permitted to view or manage the workspace connection. */
class ForbiddenError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/** Raised when a Jira connection attempt could not be established. */
class ConnectionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConnectionError';
  }
}

/** Placeholder shown in place of the real API token so the secret is never echoed back. */
const MASKED_TOKEN = '***';

/** Return a copy of a stored connection with the API token masked for display. */
function maskConnection(connection) {
  return { ...connection, apiToken: MASKED_TOKEN };
}

/**
 * AC1/AC2 - A workspace admin connects the workspace to Jira. Credentials are verified
 * against Jira before anything is persisted; a failed check raises a ConnectionError and
 * leaves no partial connection (AC6). The returned view masks the token.
 */
async function connectWorkspace(user, { workspaceId, credentials }, { connectionStore, httpClient }) {
  if (!isWorkspaceAdmin(user, workspaceId)) {
    throw new ForbiddenError('Only workspace admins can connect Jira');
  }
  let identity;
  try {
    identity = await verifyCredentials(credentials, httpClient);
  } catch (err) {
    throw new ConnectionError(`Could not connect to Jira: ${err.message}`);
  }
  const connection = {
    ...credentials,
    connectedBy: user.id,
    accountId: identity.accountId,
    displayName: identity.displayName,
  };
  connectionStore.saveConnection(workspaceId, connection);
  return { ok: true, connection: maskConnection(connection) };
}

/**
 * AC4 - A workspace admin disconnects the workspace from Jira.
 */
function disconnectWorkspace(user, { workspaceId }, { connectionStore }) {
  if (!isWorkspaceAdmin(user, workspaceId)) {
    throw new ForbiddenError('Only workspace admins can disconnect Jira');
  }
  connectionStore.removeConnection(workspaceId);
  return { ok: true };
}

/**
 * AC3 - Resolve the workspace connection for board usage. Deliberately takes no user: the
 * connection is workspace-scoped and available to all boards with no per-user auth.
 */
function getWorkspaceJira({ workspaceId }, { connectionStore }) {
  return connectionStore.getConnection(workspaceId);
}

/**
 * AC5 - A workspace admin views the connection settings. The token is masked so the secret
 * is never echoed. Non-admins cannot access this at all.
 */
function getConnectionSettings(user, { workspaceId }, { connectionStore }) {
  if (!isWorkspaceAdmin(user, workspaceId)) {
    throw new ForbiddenError('Only workspace admins can view the Jira connection');
  }
  const connection = connectionStore.getConnection(workspaceId);
  return connection ? maskConnection(connection) : null;
}

module.exports = {
  ForbiddenError,
  ConnectionError,
  connectWorkspace,
  disconnectWorkspace,
  getWorkspaceJira,
  getConnectionSettings,
};
