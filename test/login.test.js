const test = require("node:test");
const assert = require("node:assert");

const { login } = require("../src/auth/login.js");
const userStore = require("../src/auth/userStore.js");
const sessionStore = require("../src/auth/sessionStore.js");
const { hashPassword, verifyPassword } = require("../src/auth/passwords.js");

// Fixture credentials seeded into the in-memory user store.
const SEED_EMAIL = "user@example.com";
const SEED_PASSWORD = "Correct-Password-1";

test("passwords: verifyPassword accepts the original and rejects others", () => {
  const stored = hashPassword(SEED_PASSWORD);
  assert.match(stored, /.+:.+/, "stored value is salt:hash");
  assert.strictEqual(verifyPassword(SEED_PASSWORD, stored), true);
  assert.strictEqual(verifyPassword("something-else", stored), false);
});

test("bootstrap: userStore finds the seeded verified user and returns null for unknown", () => {
  const user = userStore.findByEmail(SEED_EMAIL);
  assert.ok(user, "seeded user is found");
  assert.strictEqual(user.email, SEED_EMAIL);
  assert.ok(user.id, "user has an id");
  assert.strictEqual(userStore.findByEmail("nobody@example.com"), null);
});

test("AC1: correct credentials return 200 with a valid session token", () => {
  const { status, body } = login({ email: SEED_EMAIL, password: SEED_PASSWORD });
  assert.strictEqual(status, 200);
  assert.strictEqual(typeof body.token, "string");
  assert.ok(body.token.length > 0, "token is a non-empty string");

  // The token resolves to a real session for the seeded user.
  const session = sessionStore.getSession(body.token);
  assert.ok(session, "session exists for issued token");
  assert.strictEqual(session.userId, userStore.findByEmail(SEED_EMAIL).id);
});

test("AC3: correct email with wrong password returns 401", () => {
  const { status } = login({ email: SEED_EMAIL, password: "wrong-password" });
  assert.strictEqual(status, 401);
});

test("AC4: wrong password response carries an invalid-credentials message", () => {
  const { body } = login({ email: SEED_EMAIL, password: "wrong-password" });
  assert.strictEqual(typeof body.error, "string");
  assert.match(body.error, /invalid/i);
});

test("AC5: unregistered email returns 401 with the same invalid message (no enumeration)", () => {
  const { status, body } = login({ email: "nobody@example.com", password: "anything" });
  assert.strictEqual(status, 401);
  assert.match(body.error, /invalid/i);

  const wrongPw = login({ email: SEED_EMAIL, password: "wrong-password" });
  assert.strictEqual(body.error, wrongPw.body.error, "same message for unknown email and wrong password");
});

test("AC5 hardening: unknown email still runs a password verification (no timing enumeration)", () => {
  const passwords = require("../src/auth/passwords.js");
  const original = passwords.verifyPassword;
  let calls = 0;
  passwords.verifyPassword = (plain, stored) => {
    calls += 1;
    return original(plain, stored);
  };
  try {
    const unknown = login({ email: "nobody@example.com", password: "anything" });
    assert.strictEqual(unknown.status, 401);
    assert.strictEqual(
      calls,
      1,
      "verifyPassword must run even when the email is unknown, so the found/not-found paths take equivalent time"
    );
  } finally {
    passwords.verifyPassword = original;
  }
});

test("AC6: email lookup is case-insensitive and password is still evaluated", () => {
  const ok = login({ email: "USER@Example.com", password: SEED_PASSWORD });
  assert.strictEqual(ok.status, 200, "matched despite casing");
  assert.strictEqual(typeof ok.body.token, "string");

  const badPw = login({ email: "USER@Example.com", password: "wrong-password" });
  assert.strictEqual(badPw.status, 401, "password still checked against matched account");
});

test("AC7: empty email surfaces an email-required validation error", () => {
  const { status, body } = login({ email: "", password: "x" });
  assert.strictEqual(status, 400);
  assert.match(body.error, /email.*required/i);

  // Whitespace-only is also treated as empty.
  assert.strictEqual(login({ email: "   ", password: "x" }).status, 400);
});

test("AC8: empty password surfaces a password-required validation error", () => {
  const { status, body } = login({ email: SEED_EMAIL, password: "" });
  assert.strictEqual(status, 400);
  assert.match(body.error, /password.*required/i);
});
