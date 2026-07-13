const test = require("node:test");
const assert = require("node:assert");
const { handleLogin } = require("../../src/auth/loginHandler.js");
const { GENERIC_LOGIN_ERROR, AUTH_AREA_PATH } = require("../../src/auth/constants.js");
const { resetStore, seedUser } = require("../../src/auth/credentialStore.js");

const KNOWN = { email: "user@example.com", password: "correct-horse" };

test.beforeEach(() => {
  resetStore();
  seedUser(KNOWN.email, KNOWN.password);
});

function loginRequest(body) {
  return { method: "POST", headers: {}, body };
}

// AC1 — Valid credentials → redirect to the authenticated area.
test("AC1: valid credentials redirect to the authenticated area", () => {
  const res = handleLogin(loginRequest({ email: KNOWN.email, password: KNOWN.password }));
  assert.strictEqual(res.status, 302);
  assert.strictEqual(res.headers.Location, AUTH_AREA_PATH);
});

// The session cookie must be hardened so the id cannot be read by scripts
// (HttpOnly) or sent over plain HTTP (Secure).
test("session cookie is marked HttpOnly and Secure", () => {
  const res = handleLogin(loginRequest({ email: KNOWN.email, password: KNOWN.password }));
  const setCookie = res.headers["Set-Cookie"];
  assert.match(setCookie, /;\s*HttpOnly/i);
  assert.match(setCookie, /;\s*Secure/i);
});

// AC3/4 at the HTTP layer — invalid credentials do not redirect and show the generic error.
test("AC3/AC4: invalid credentials return the generic error without redirecting", () => {
  const unknown = handleLogin(loginRequest({ email: "nobody@example.com", password: "x" }));
  assert.strictEqual(unknown.status, 401);
  assert.ok(unknown.body.includes(GENERIC_LOGIN_ERROR));

  const wrongPassword = handleLogin(loginRequest({ email: KNOWN.email, password: "wrong" }));
  assert.strictEqual(wrongPassword.status, 401);
  assert.ok(wrongPassword.body.includes(GENERIC_LOGIN_ERROR));
});

// A direct/non-browser POST bypasses client-side validateLoginForm, so the
// handler must not crash on a body that omits the password (or email) field;
// it must degrade to the generic 401 rather than throwing.
test("missing password field returns the generic 401 instead of throwing", () => {
  const res = handleLogin(loginRequest({ email: KNOWN.email }));
  assert.strictEqual(res.status, 401);
  assert.ok(res.body.includes(GENERIC_LOGIN_ERROR));
});

test("missing email field returns the generic 401 instead of throwing", () => {
  const res = handleLogin(loginRequest({ password: "correct-horse" }));
  assert.strictEqual(res.status, 401);
  assert.ok(res.body.includes(GENERIC_LOGIN_ERROR));
});
