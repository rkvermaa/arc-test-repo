const LOGIN_PATH = '/login';
const DASHBOARD_PATH = '/dashboard';

/** Stateless check for an active session ({ userId } or null/undefined). */
function isAuthenticated(session) {
  return Boolean(session) && Boolean(session.userId);
}

function isProtected(path, protectedRoutes) {
  return Array.from(protectedRoutes || []).includes(path);
}

/**
 * Decide whether a navigation to `path` is allowed for `session`.
 * Returns { allow: true } or { allow: false, redirectTo } where redirectTo
 * points at the login page with the requested path preserved in `next`.
 */
function guardRoute(path, session, { protectedRoutes } = {}) {
  if (!isProtected(path, protectedRoutes) || isAuthenticated(session)) {
    return { allow: true };
  }
  return { allow: false, redirectTo: `${LOGIN_PATH}?next=${encodeURIComponent(path)}` };
}

/**
 * Resolve where to send the user after a successful login. Returns `next`
 * only when it is a safe internal path (single leading slash, so schemes and
 * protocol-relative `//host` or `/\host` forms cannot redirect off-origin);
 * otherwise falls back to the dashboard.
 */
function resolveLoginRedirect(next) {
  if (typeof next === 'string' && /^\/(?![/\\])/.test(next)) {
    return next;
  }
  return DASHBOARD_PATH;
}

module.exports = {
  LOGIN_PATH,
  DASHBOARD_PATH,
  isAuthenticated,
  isProtected,
  guardRoute,
  resolveLoginRedirect,
};
