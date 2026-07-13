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

// AC3/4 at the HTTP layer — invalid credentials do not redirect and show the generic error.
test("AC3/AC4: invalid credentials return the generic error without redirecting", () => {
  const unknown = handleLogin(loginRequest({ email: "nobody@example.com", password: "x" }));
  assert.strictEqual(unknown.status, 401);
  assert.ok(unknown.body.includes(GENERIC_LOGIN_ERROR));

  const wrongPassword = handleLogin(loginRequest({ email: KNOWN.email, password: "wrong" }));
  assert.strictEqual(wrongPassword.status, 401);
  assert.ok(wrongPassword.body.includes(GENERIC_LOGIN_ERROR));
});
