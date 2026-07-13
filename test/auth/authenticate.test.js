const test = require("node:test");
const assert = require("node:assert");
const { authenticate } = require("../../src/auth/authenticate.js");
const { GENERIC_LOGIN_ERROR } = require("../../src/auth/constants.js");
const { resetStore, seedUser } = require("../../src/auth/credentialStore.js");

const KNOWN = { email: "user@example.com", password: "correct-horse" };

test.beforeEach(() => {
  resetStore();
  seedUser(KNOWN.email, KNOWN.password);
});

// AC3 — Nonexistent email → generic error that does not disclose the source.
test("AC3: unknown email returns the generic error", () => {
  const result = authenticate("nobody@example.com", "whatever");
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.error, GENERIC_LOGIN_ERROR);
});

// AC4 — Correct email, wrong password → the SAME generic error (byte-identical).
test("AC4: correct email with wrong password returns the same generic error", () => {
  const unknown = authenticate("nobody@example.com", "whatever");
  const wrongPassword = authenticate(KNOWN.email, "wrong-password");
  assert.strictEqual(wrongPassword.ok, false);
  assert.strictEqual(wrongPassword.error, GENERIC_LOGIN_ERROR);
  // The two failure messages must be indistinguishable so the source is never revealed.
  assert.strictEqual(wrongPassword.error, unknown.error);
});

test("valid credentials authenticate successfully", () => {
  const result = authenticate(KNOWN.email, KNOWN.password);
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.user.email, KNOWN.email);
});
