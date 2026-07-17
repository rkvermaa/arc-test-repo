const test = require("node:test");
const assert = require("node:assert");

const { createServer } = require("../src/server.js");

const SEED_EMAIL = "user@example.com";
const SEED_PASSWORD = "Correct-Password-1";

// Start the server on an ephemeral port and return { base, close }.
async function startServer() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return {
    base: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test("AC2: token from login authenticates a subsequent request", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const loginRes = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: SEED_EMAIL, password: SEED_PASSWORD }),
  });
  assert.strictEqual(loginRes.status, 200);
  const { token } = await loginRes.json();
  assert.strictEqual(typeof token, "string");
  assert.ok(token.length > 0);

  // The token works on a later request.
  const meRes = await fetch(`${base}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.strictEqual(meRes.status, 200);
  const meBody = await meRes.json();
  assert.ok(meBody.userId, "me returns the authenticated userId");
});

test("AC2: a bogus token is rejected with 401", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const meRes = await fetch(`${base}/auth/me`, {
    headers: { Authorization: "Bearer not-a-real-token" },
  });
  assert.strictEqual(meRes.status, 401);
});

test("AC2: missing Authorization header on /auth/me is rejected with 401", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const meRes = await fetch(`${base}/auth/me`);
  assert.strictEqual(meRes.status, 401);
});

test("server: wrong password over HTTP returns 401 with invalid message", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: SEED_EMAIL, password: "wrong-password" }),
  });
  assert.strictEqual(res.status, 401);
  const body = await res.json();
  assert.match(body.error, /invalid/i);
});

test("server: empty email over HTTP returns 400 email-required", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "", password: "x" }),
  });
  assert.strictEqual(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /email.*required/i);
});

test("server: malformed JSON body returns 400", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not valid json",
  });
  assert.strictEqual(res.status, 400);
});

test("server: oversized request body is rejected with 413", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  // Body well beyond the 1MB cap.
  const huge = "x".repeat(2 * 1024 * 1024);
  const res = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: huge, password: "x" }),
  });
  assert.strictEqual(res.status, 413);
});

test("server: unknown route returns 404", async (t) => {
  const { base, close } = await startServer();
  t.after(close);

  const res = await fetch(`${base}/nope`);
  assert.strictEqual(res.status, 404);
});
