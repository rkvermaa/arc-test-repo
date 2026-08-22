/**
 * Login orchestration - pure logic with no HTTP knowledge. Validates input,
 * checks credentials against the user store, and starts a session on success.
 * Returns { status, body } for the HTTP layer to serialize.
 */
const userStore = require("./userStore.js");
const sessionStore = require("./sessionStore.js");
const { verifyPassword } = require("./passwords.js");

// Same message for wrong password and unknown email so we do not reveal
// which emails are registered (no user-enumeration leak).
const INVALID_CREDENTIALS = "Invalid email or password";

function login({ email, password } = {}) {
  // Validation first (AC7, AC8): email is reported before password.
  if (typeof email !== "string" || email.trim() === "") {
    return { status: 400, body: { error: "Email is required" } };
  }
  if (typeof password !== "string" || password === "") {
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
