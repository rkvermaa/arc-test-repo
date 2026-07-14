const test = require("node:test");
const assert = require("node:assert");
const { login, authenticate, isValidEmailFormat } = require("../src/auth.js");

test("module exposes a login function", () => {
  assert.strictEqual(typeof login, "function");
});

// AC5 — empty email → 400 "email required"
test("AC5: empty email returns 400 with email-required error", () => {
  const empty = login({ email: "", password: "Correct1!" });
  assert.strictEqual(empty.status, 400);
  assert.match(empty.body.error, /email is required/i);

  const missing = login({ password: "Correct1!" });
  assert.strictEqual(missing.status, 400);
  assert.match(missing.body.error, /email is required/i);
});

// AC8 — malformed email → 400 "invalid email format"
test("AC8: malformed email returns 400 with invalid-format error", () => {
  const noAt = login({ email: "aliceexample.com", password: "Correct1!" });
  assert.strictEqual(noAt.status, 400);
  assert.match(noAt.body.error, /invalid email format/i);

  const noDomain = login({ email: "alice@", password: "Correct1!" });
  assert.strictEqual(noDomain.status, 400);
  assert.match(noDomain.body.error, /invalid email format/i);

  assert.strictEqual(isValidEmailFormat("alice@example.com"), true);
});

// AC6 — empty password → 400 "password required"
test("AC6: empty password returns 400 with password-required error", () => {
  const res = login({ email: "alice@example.com", password: "" });
  assert.strictEqual(res.status, 400);
  assert.match(res.body.error, /password is required/i);
});

// AC4 — unknown email → 401 generic (no enumeration)
test("AC4: unknown email returns 401 generic error", () => {
  const res = login({ email: "nobody@example.com", password: "Correct1!" });
  assert.strictEqual(res.status, 401);
  assert.match(res.body.error, /invalid/i);
});

// AC3 — correct email, wrong password → 401, byte-for-byte equal to AC4 body
test("AC3: wrong password returns 401 indistinguishable from unknown email", () => {
  const wrongPass = login({ email: "alice@example.com", password: "WrongPass9!" });
  assert.strictEqual(wrongPass.status, 401);
  assert.match(wrongPass.body.error, /invalid/i);

  const unknownEmail = login({ email: "nobody@example.com", password: "Correct1!" });
  assert.strictEqual(wrongPass.status, unknownEmail.status);
  assert.deepStrictEqual(wrongPass.body, unknownEmail.body);
});

// AC7 — locked account with correct creds → 403; wrong creds still 401
test("AC7: locked account with correct creds returns 403", () => {
  const res = login({ email: "locked@example.com", password: "Correct1!" });
  assert.strictEqual(res.status, 403);
  assert.match(res.body.error, /not accessible/i);
});

test("AC7 guard: locked account with wrong password still returns 401", () => {
  const res = login({ email: "locked@example.com", password: "wrong" });
  assert.strictEqual(res.status, 401);
  assert.match(res.body.error, /invalid/i);
});

// AC1 — valid creds → 200 + session token
test("AC1: valid credentials return 200 with a session token", () => {
  const res = login({ email: "alice@example.com", password: "Correct1!" });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(typeof res.body.token, "string");
  assert.ok(res.body.token.length > 0);
});

// AC2 — token usable on subsequent requests
test("AC2: session token authenticates subsequent requests", () => {
  const { body } = login({ email: "alice@example.com", password: "Correct1!" });
  const ok = authenticate(body.token);
  assert.strictEqual(ok.status, 200);
  assert.strictEqual(ok.body.email, "alice@example.com");

  const bad = authenticate("bogus-token");
  assert.strictEqual(bad.status, 401);
});

// Regression (review critical): a non-string password must be rejected as a
// validation error, never reach the hashing function and crash the process.
test("non-string password returns 400 and never reaches hashing", () => {
  for (const password of [123, {}, [], true]) {
    const res = login({ email: "alice@example.com", password });
    assert.strictEqual(res.status, 400);
    assert.match(res.body.error, /password is required/i);
  }
});

// Regression (review critical): non-object credentials must not throw.
test("null / non-object credentials return 400 rather than throwing", () => {
  assert.doesNotThrow(() => login(null));
  assert.doesNotThrow(() => login("not-an-object"));
  assert.strictEqual(login(null).status, 400);
});

// Regression (review minor): a whitespace-padded but otherwise valid registered
// email is trimmed before both format validation and lookup, so it authenticates.
test("whitespace-padded valid email is trimmed and authenticates", () => {
  const res = login({ email: "  alice@example.com  ", password: "Correct1!" });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(typeof res.body.token, "string");
});

// Regression (review/security important): the unknown-email path must perform the
// same scrypt hashing work as the wrong-password path, so the two are
// indistinguishable by timing (no account enumeration). scrypt at default cost
// takes tens of ms; the buggy short-circuit returned in <1ms.
test("AC4 timing: unknown-email path still performs hashing work", () => {
  const start = Date.now();
  const res = login({ email: "nobody@example.com", password: "Correct1!" });
  const elapsed = Date.now() - start;
  assert.strictEqual(res.status, 401);
  assert.ok(elapsed > 5, `expected hashing work (>5ms) on unknown-email path, got ${elapsed}ms`);
});
