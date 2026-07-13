/**
 * Verify submitted credentials against the credential store. Every failure -
 * whether the email is unknown or the password is wrong - returns the same
 * generic error so the caller cannot tell which field was at fault.
 */
const { findByEmail } = require("./credentialStore.js");
const { hashPassword, verifyPassword } = require("./passwords.js");
const { GENERIC_LOGIN_ERROR } = require("./constants.js");

// A fixed decoy hash used when the email is unknown, so the no-user branch does
// the same scrypt work as a real password check. Without this, an unknown email
// returns instantly while a known email runs scrypt - an observable timing
// oracle that reveals which emails are registered despite the identical error.
const DECOY_PASSWORD_HASH = hashPassword("decoy-password-for-timing-equalization");

function authenticate(email, password) {
  const user = findByEmail(email);
  const passwordHash = user ? user.passwordHash : DECOY_PASSWORD_HASH;
  const passwordMatches = verifyPassword(password, passwordHash);
  if (!user || !passwordMatches) {
    return { ok: false, error: GENERIC_LOGIN_ERROR };
  }
  return { ok: true, user: { id: user.id, email: user.email } };
}

module.exports = { authenticate };
