/**
 * Verify submitted credentials against the credential store. Every failure -
 * whether the email is unknown or the password is wrong - returns the same
 * generic error so the caller cannot tell which field was at fault.
 */
const { findByEmail } = require("./credentialStore.js");
const { verifyPassword } = require("./passwords.js");
const { GENERIC_LOGIN_ERROR } = require("./constants.js");

function authenticate(email, password) {
  const user = findByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { ok: false, error: GENERIC_LOGIN_ERROR };
  }
  return { ok: true, user: { id: user.id, email: user.email } };
}

module.exports = { authenticate };
