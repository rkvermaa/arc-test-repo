const test = require("node:test");
const assert = require("node:assert");

const { createServer } = require("../src/server.js");

const SEED_EMAIL = "user@example.com";
const SEED_PASSWORD = "Correct-Password-1";

// Start the server on an ephemeral port for a single test body, then close it.
async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    await run(base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function postLogin(base, payload) {
  return fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// AC1/AC2: correct credentials return 200 + token, and the token authenticates
// a subsequent GET /auth/me request.
test("AC2: returned token authenticates a subsequent request", async () => {
  await withServer(async (base) => {
    const loginRes = await postLogin(base, { email: SEED_EMAIL, password: SEED_PASSWORD });
    assert.strictEqual(loginRes.status, 200);
    const { token } = await loginRes.json();
    assert.ok(token && token.length > 0);

    const meRes = await fetch(`${base}/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.strictEqual(meRes.status, 200);
    const me = await meRes.json();
    assert.strictEqual(me.userId, "user-1");
  });
});

test("AC2: a bogus token is rejected with 401", async () => {
  await withServer(async (base) => {
    const meRes = await fetch(`${base}/auth/me`, {
      headers: { authorization: "Bearer not-a-real-token" },
    });
    assert.strictEqual(meRes.status, 401);
  });
});

test("AC3/AC4 over HTTP: wrong password returns 401 with an invalid-credentials message", async () => {
  await withServer(async (base) => {
    const res = await postLogin(base, { email: SEED_EMAIL, password: "wrong" });
    assert.strictEqual(res.status, 401);
    const body = await res.json();
    assert.match(body.error, /invalid/i);
  });
});
