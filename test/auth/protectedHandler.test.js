const test = require("node:test");
const assert = require("node:assert");
const { handleLogin } = require("../../src/auth/loginHandler.js");
const { handleProtected } = require("../../src/auth/protectedHandler.js");
const { SESSION_COOKIE } = require("../../src/auth/constants.js");
const { resetStore, seedUser } = require("../../src/auth/credentialStore.js");

const KNOWN = { email: "user@example.com", password: "correct-horse" };

test.beforeEach(() => {
  resetStore();
  seedUser(KNOWN.email, KNOWN.password);
});

// AC2 — the session established at login persists into a later navigation.
test("AC2: login sets a session cookie that authorizes a subsequent request", () => {
  const login = handleLogin({ method: "POST", headers: {}, body: KNOWN });
  const setCookie = login.headers["Set-Cookie"];
  assert.ok(setCookie, "expected a Set-Cookie header on successful login");
  assert.ok(setCookie.startsWith(`${SESSION_COOKIE}=`));

  // Simulate the browser echoing the cookie back on the next navigation.
  const cookie = setCookie.split(";")[0];
  const protectedRes = handleProtected({ headers: { cookie } });
  assert.strictEqual(protectedRes.status, 200);
  assert.strictEqual(protectedRes.user.email, KNOWN.email);
});

test("AC2: a request with no session cookie is not authorized", () => {
  assert.strictEqual(handleProtected({ headers: {} }).status, 401);
});

test("AC2: a request with an invalid session cookie is not authorized", () => {
  const res = handleProtected({ headers: { cookie: `${SESSION_COOKIE}=bogus` } });
  assert.strictEqual(res.status, 401);
});
