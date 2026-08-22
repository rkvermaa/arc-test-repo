const test = require("node:test");
const assert = require("node:assert");

const { login } = require("../src/auth/login.js");
const userStore = require("../src/auth/userStore.js");

// Shared fixture: the seeded, verified user every acceptance criterion relies on.
const SEED_EMAIL = "user@example.com";
const SEED_PASSWORD = "Correct-Password-1";

test("userStore.findByEmail returns the seeded user and null for unknown emails", () => {
  const user = userStore.findByEmail(SEED_EMAIL);
  assert.ok(user, "seeded user should be found");
  assert.strictEqual(user.email, SEED_EMAIL);
  assert.strictEqual(userStore.findByEmail("nobody@example.com"), null);
});

// AC1: correct credentials return 200 + a valid, non-empty token.
test("AC1: correct credentials return 200 with a non-empty token", () => {
  const { status, body } = login({ email: SEED_EMAIL, password: SEED_PASSWORD });
  assert.strictEqual(status, 200);
  assert.strictEqual(typeof body.token, "string");
  assert.ok(body.token.length > 0, "token should be a non-empty string");
});

// AC3: correct email but wrong password returns 401.
test("AC3: correct email, wrong password returns 401", () => {
  const { status } = login({ email: SEED_EMAIL, password: "wrong" });
  assert.strictEqual(status, 401);
});

// AC4: the wrong-password response carries an invalid-credentials message.
test("AC4: wrong password response has an invalid-credentials error message", () => {
  const { body } = login({ email: SEED_EMAIL, password: "wrong" });
  assert.strictEqual(typeof body.error, "string");
  assert.match(body.error, /invalid/i);
});

// AC5: an unregistered email returns 401 with the same message (no enumeration leak).
test("AC5: unknown email returns 401 with the same invalid-credentials message", () => {
  const unknown = login({ email: "nobody@example.com", password: "anything" });
  const wrongPw = login({ email: SEED_EMAIL, password: "wrong" });
  assert.strictEqual(unknown.status, 401);
  assert.match(unknown.body.error, /invalid/i);
  assert.strictEqual(unknown.body.error, wrongPw.body.error);
});

// AC6: email lookup is case-insensitive; the password is still evaluated.
test("AC6a: mismatched-case email with correct password returns 200 + token", () => {
  const { status, body } = login({ email: "USER@Example.com", password: SEED_PASSWORD });
  assert.strictEqual(status, 200);
  assert.ok(body.token && body.token.length > 0);
});

test("AC6b: mismatched-case email with wrong password still returns 401", () => {
  const { status } = login({ email: "USER@Example.com", password: "wrong" });
  assert.strictEqual(status, 401);
});

// AC7: empty email surfaces an "email required" validation error.
test("AC7: empty email returns a validation error indicating email is required", () => {
  const { status, body } = login({ email: "", password: "x" });
  assert.strictEqual(status, 400);
  assert.match(body.error, /email.*required/i);
});

// AC8: empty password surfaces a "password required" validation error.
test("AC8: empty password returns a validation error indicating password is required", () => {
  const { status, body } = login({ email: SEED_EMAIL, password: "" });
  assert.strictEqual(status, 400);
  assert.match(body.error, /password.*required/i);
});
