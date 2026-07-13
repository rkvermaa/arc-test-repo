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

// AC3/AC4 non-disclosure also implies the two failure paths must not be
// distinguishable by timing: if the unknown-email branch skips password
// hashing it becomes an email-enumeration oracle. Both failing paths should do
// equivalent hashing work, so their durations must be in the same ballpark.
test("unknown-email and wrong-password paths take comparable time (no enumeration oracle)", () => {
  const ITERATIONS = 8;
  const meanDuration = (email, password) => {
    // Warm up so JIT/allocation costs are not attributed to the first sample.
    authenticate(email, password);
    let total = 0;
    for (let i = 0; i < ITERATIONS; i++) {
      const start = process.hrtime.bigint();
      authenticate(email, password);
      total += Number(process.hrtime.bigint() - start);
    }
    return total / ITERATIONS;
  };

  const unknownEmail = meanDuration("nobody@example.com", "any-password");
  const wrongPassword = meanDuration(KNOWN.email, "wrong-password");

  // Both branches run one scrypt hash, so the ratio is ~1. A lenient 0.3 floor
  // fails loudly if the unknown-email branch skips hashing (ratio ~0.001) while
  // tolerating scheduling/GC noise.
  assert.ok(
    unknownEmail >= wrongPassword * 0.3,
    `unknown-email path (${unknownEmail}ns) skips hashing vs wrong-password (${wrongPassword}ns)`
  );
});
