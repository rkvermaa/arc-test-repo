/** Stateless authorization check for the project-admin role. */
function isProjectAdmin(user) {
  return Boolean(user) && user.role === 'admin';
}

module.exports = { isProjectAdmin };
