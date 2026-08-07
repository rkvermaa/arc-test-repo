const { isProjectAdmin } = require('../auth/permissions');

const CONNECT_ACTION = {
  id: 'connect-bitbucket',
  label: 'Connect Bitbucket',
  href: '/settings/bitbucket/connect',
};

const DISCONNECT_REPO_ACTION = { id: 'disconnect-bitbucket-repo', label: 'Disconnect' };
const REPLACE_REPO_ACTION = { id: 'replace-bitbucket-repo', label: 'Replace' };

/**
 * Build the project settings view-model.
 * - `connectBitbucketAction` is offered to admins who have not linked an account.
 * - `connectedRepo` is the repo currently linked to the project (displayed to everyone).
 * - `repoActions` (disconnect / replace) are exposed only to admins when a repo is connected.
 */
function getProjectSettings(user, { tokenStore, repoStore, projectId } = {}) {
  const admin = isProjectAdmin(user);
  const connectedRepo = repoStore && projectId ? repoStore.getRepo(projectId) : null;

  const showConnect = admin && !tokenStore.hasBitbucketAccount(user.id);
  const showRepoActions = admin && Boolean(connectedRepo);

  return {
    connectBitbucketAction: showConnect ? { ...CONNECT_ACTION } : null,
    connectedRepo: connectedRepo || null,
    repoActions: showRepoActions ? [{ ...DISCONNECT_REPO_ACTION }, { ...REPLACE_REPO_ACTION }] : [],
  };
}

module.exports = {
  getProjectSettings,
  CONNECT_ACTION,
  DISCONNECT_REPO_ACTION,
  REPLACE_REPO_ACTION,
};
