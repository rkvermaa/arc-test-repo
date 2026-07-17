/**
 * Login orchestration: validate input, check credentials, start a session.
 * Pure logic with no HTTP knowledge - returns { status, body }.
 */
const userStore = require("./userStore.js");
const sessionStore = require("./sessionStore.js");
const { verifyPassword } = require("./passwords.js");

// Same message for wrong password and unknown email so we never leak which
// emails are registered (no user enumeration).
const INVALID_CREDENTIALS = "Invalid email or password";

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
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { status: 401, body: { error: INVALID_CREDENTIALS } };
  }

  const token = sessionStore.createSession(user.id);
  return { status: 200, body: { token } };
}

module.exports = { login };
