const { isWorkspaceAdmin } = require('../auth/permissions');

const CONNECT_ACTION = {
  id: 'connect-jira',
  label: 'Connect Jira',
  href: '/settings/jira/connect',
};

const DISCONNECT_ACTION = {
  id: 'disconnect-jira',
  label: 'Disconnect Jira',
  href: '/settings/jira/disconnect',
};

/**
 * Build the workspace settings view-model. Only a workspace admin gets any management
 * surface (AC5); the connect/disconnect actions are mutually exclusive based on whether the
 * workspace already has a Jira connection (AC1/AC4).
 */
function getWorkspaceSettings(user, { workspaceId, connectionStore }) {
  if (!isWorkspaceAdmin(user)) {
    return { connectJiraAction: null, disconnectJiraAction: null };
  }
  const connected = connectionStore.hasConnection(workspaceId);
  return {
    connectJiraAction: connected ? null : { ...CONNECT_ACTION },
    disconnectJiraAction: connected ? { ...DISCONNECT_ACTION } : null,
  };
}

module.exports = { getWorkspaceSettings, CONNECT_ACTION, DISCONNECT_ACTION };
