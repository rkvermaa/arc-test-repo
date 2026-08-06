/** Stateless authorization check for the project-admin role. */
function isProjectAdmin(user) {
  return Boolean(user) && user.role === 'admin';
}

/**
 * Object-level authorization check: is `user` an admin of the SPECIFIC workspace?
 * A user carries per-workspace roles (`user.workspaceRoles[workspaceId]`), so a global role
 * flag can never authorize actions on an arbitrary workspace - preventing cross-tenant access.
 */
function isWorkspaceAdmin(user, workspaceId) {
  if (!user || !workspaceId) {
    return false;
  }
  const roles = user.workspaceRoles;
  return Boolean(roles) && roles[workspaceId] === 'admin';
}

module.exports = { isProjectAdmin, isWorkspaceAdmin };
