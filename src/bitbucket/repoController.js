const { isProjectAdmin } = require('../auth/permissions');
const { ForbiddenError } = require('./connectController');

function requireAdmin(user, action) {
  if (!isProjectAdmin(user)) {
    throw new ForbiddenError(`Only project admins can ${action} the Bitbucket repo`);
  }
}

/** Admin removes the connected Bitbucket repo from the project. */
function disconnectRepo(user, { projectId, repoStore }) {
  requireAdmin(user, 'disconnect');
  repoStore.disconnectRepo(projectId);
  return { connectedRepo: null };
}

/** Admin swaps the connected repo for a newly selected one, overwriting any existing link. */
function replaceRepo(user, { projectId, repo, repoStore }) {
  requireAdmin(user, 'replace');
  if (!repo || !repo.workspace || !repo.repoSlug) {
    throw new TypeError('A repo selection with workspace and repoSlug is required');
  }
  const connectedRepo = repoStore.connectRepo(projectId, repo);
  return { connectedRepo };
}

module.exports = { disconnectRepo, replaceRepo };
