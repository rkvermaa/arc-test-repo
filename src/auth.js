/**
 * Login credential validation and session authentication logic. Pure functions
 * over the in-memory user and session stores — no I/O, so the HTTP layer stays thin.
 */
const { findByEmail, verifyPassword } = require("./users.js");
const { createSession, getSession } = require("./sessions.js");

// Requires a non-empty local part, an "@", and a dotted domain with a TLD.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmailFormat(email) {
  return typeof email === "string" && EMAIL_RE.test(email);
}

function login({ email, password } = {}) {
  // Ordering matters: validation errors (400) before credential checks so we never
  // leak whether an account exists via differing status codes.
  if (!email) {
    return { status: 400, body: { error: "Email is required" } };
  }
  if (!isValidEmailFormat(email)) {
    return { status: 400, body: { error: "Invalid email format" } };
  }
  if (!password) {
    return { status: 400, body: { error: "Password is required" } };
  }

  const user = findByEmail(email);
  // Unknown email and wrong password return the identical response so the two are
  // indistinguishable to the caller (no account enumeration).
  if (!user || !verifyPassword(user, password)) {
    return { status: 401, body: { error: "Invalid email or password" } };
  }

  // Account status is only checked once the password is proven correct, so a 403
  // never reveals account state to someone without valid credentials.
  if (user.status !== "active") {
    return { status: 403, body: { error: "Account is not accessible" } };
  }

  return { status: 200, body: { token: createSession(user.email) } };
}

function authenticate(token) {
  const session = token ? getSession(token) : null;
  if (!session) {
    return { status: 401, body: { error: "Invalid or expired session" } };
  }
  return { status: 200, body: { email: session.email } };
}

module.exports = { login, authenticate, isValidEmailFormat };
