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

function login(credentials) {
  // Tolerate any shape at this trust boundary — a non-object body must not throw.
  const source =
    credentials && typeof credentials === "object" ? credentials : {};
  const { email: rawEmail, password } = source;

  // Normalize once so format validation and lookup agree on the same value.
  const email = typeof rawEmail === "string" ? rawEmail.trim() : rawEmail;

  // Ordering matters: validation errors (400) before credential checks so we never
  // leak whether an account exists via differing status codes.
  if (!email) {
    return { status: 400, body: { error: "Email is required" } };
  }
  if (!isValidEmailFormat(email)) {
    return { status: 400, body: { error: "Invalid email format" } };
  }
  // A non-string password is treated the same as a missing one: it is a validation
  // error and must never reach the hashing function (which would throw and crash).
  if (typeof password !== "string" || password.length === 0) {
    return { status: 400, body: { error: "Password is required" } };
  }

  const user = findByEmail(email);
  // verifyPassword performs equivalent scrypt work even when the user is unknown,
  // so unknown-email and wrong-password paths return the identical response AND take
  // comparable time — indistinguishable to the caller (no account enumeration).
  if (!verifyPassword(user, password)) {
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
