/** Shared constants for the login/session feature. */

// A single generic message reused for every authentication failure so the
// response never discloses whether the email or the password was at fault.
const GENERIC_LOGIN_ERROR = "Invalid email or password.";

// Path of the authenticated area users land on after a successful login.
const AUTH_AREA_PATH = "/dashboard";

// Name of the cookie that carries the session id across navigations.
const SESSION_COOKIE = "sid";

module.exports = { GENERIC_LOGIN_ERROR, AUTH_AREA_PATH, SESSION_COOKIE };
