const { hashPassword, verifyPassword } = require('./password');

const LOGIN_PATH = '/login';
const DASHBOARD_PATH = '/dashboard';
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password';

// Fixed dummy hash so a missing account does equivalent work to a wrong password,
// keeping the two failure branches indistinguishable by timing (no user enumeration).
const DUMMY_HASH = hashPassword('unused-dummy-password');

/**
 * Build the login page view-model. Takes no user/session - the page is viewable by
 * unauthenticated users (AC4). Optionally surfaces a prior submit failure via `error`.
 */
function getLoginPage(options = {}) {
  return {
    action: LOGIN_PATH,
    fields: [
      { name: 'email', type: 'email' },
      { name: 'password', type: 'password' },
    ],
    submitAction: { id: 'login-submit', label: 'Log in', method: 'POST', href: LOGIN_PATH },
    error: options.error || null,
  };
}

/**
 * Authenticate a submitted email/password. On success starts a session and redirects to the
 * dashboard; every failure mode returns the single generic message with no session created.
 */
function submitLogin({ email, password }, { userStore, sessionStore }) {
  const user = userStore.findByEmail(email);
  const passwordOk = verifyPassword(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !passwordOk) {
    return { error: INVALID_CREDENTIALS_MESSAGE };
  }
  const sessionId = sessionStore.create(user.id);
  return { redirectTo: DASHBOARD_PATH, sessionId };
}

module.exports = {
  LOGIN_PATH,
  DASHBOARD_PATH,
  INVALID_CREDENTIALS_MESSAGE,
  getLoginPage,
  submitLogin,
};
