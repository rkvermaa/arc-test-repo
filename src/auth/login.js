/**
 * Login orchestration: validate input, check credentials, start a session.
 * Pure logic with no HTTP knowledge - returns { status, body }.
 */
const userStore = require("./userStore.js");
const sessionStore = require("./sessionStore.js");
const passwords = require("./passwords.js");

// Same message for wrong password and unknown email so we never leak which
// emails are registered (no user enumeration).
const INVALID_CREDENTIALS = "Invalid email or password";

// Fixed dummy hash used when no account matches. Verifying the submitted
// password against it makes the unknown-email path perform the same scrypt work
// as the wrong-password path, so response timing cannot be used to enumerate
// which emails are registered.
const DUMMY_HASH = passwords.hashPassword("invalid-account-placeholder");

function isBlank(value) {
  return typeof value !== "string" || value.trim() === "";
}

/** Validate credentials and return { status, body }. */
function login({ email, password } = {}) {
  if (isBlank(email)) {
    return { status: 400, body: { error: "Email is required" } };
  }
  if (isBlank(password)) {
    return { status: 400, body: { error: "Password is required" } };
  }

  const user = userStore.findByEmail(email);
  // Always run a verification (dummy hash when no user) so found and not-found
  // paths take equivalent time - see DUMMY_HASH above.
  const target = user ? user.passwordHash : DUMMY_HASH;
  const passwordOk = passwords.verifyPassword(password, target);
  if (!user || !passwordOk) {
    return { status: 401, body: { error: INVALID_CREDENTIALS } };
  }

  const token = sessionStore.createSession(user.id);
  return { status: 200, body: { token } };
}

module.exports = { login };
