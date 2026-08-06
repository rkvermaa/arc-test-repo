/** Stateless authorization check for the project-admin role. */
function isProjectAdmin(user) {
  return Boolean(user) && user.role === 'admin';
}

/**
 * Stateless authorization check for the workspace-admin role. Kept separate from
 * isProjectAdmin so the workspace-admin concept can diverge later without touching
 * project-admin call sites.
 */
function isWorkspaceAdmin(user) {
  return Boolean(user) && user.role === 'admin';
}

module.exports = { isProjectAdmin, isWorkspaceAdmin };
