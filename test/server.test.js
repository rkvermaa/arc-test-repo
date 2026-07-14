const test = require("node:test");
const assert = require("node:assert");
const { createServer } = require("../src/server.js");

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

function request(port, { method, path, body, headers }) {
  return new Promise((resolve, reject) => {
    const http = require("node:http");
    const data = body === undefined ? null : JSON.stringify(body);
    const req = http.request(
      {
        host: "127.0.0.1",
        port,
        method,
        path,
        headers: {
          "Content-Type": "application/json",
          ...(data ? { "Content-Length": Buffer.byteLength(data) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => (raw += chunk));
        res.on("end", () =>
          resolve({ status: res.statusCode, body: raw ? JSON.parse(raw) : null })
        );
      }
    );
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

test("AC1/AC2 over HTTP: login then access /me with the token", async (t) => {
  const server = createServer();
  const port = await listen(server);
  t.after(() => server.close());

  const loginRes = await request(port, {
    method: "POST",
    path: "/login",
    body: { email: "alice@example.com", password: "Correct1!" },
  });
  assert.strictEqual(loginRes.status, 200);
  assert.strictEqual(typeof loginRes.body.token, "string");

  const meRes = await request(port, {
    method: "GET",
    path: "/me",
    headers: { Authorization: `Bearer ${loginRes.body.token}` },
  });
  assert.strictEqual(meRes.status, 200);
  assert.strictEqual(meRes.body.email, "alice@example.com");
});

test("AC3 over HTTP: bad credentials return 401", async (t) => {
  const server = createServer();
  const port = await listen(server);
  t.after(() => server.close());

  const res = await request(port, {
    method: "POST",
    path: "/login",
    body: { email: "alice@example.com", password: "nope" },
  });
  assert.strictEqual(res.status, 401);
});

test("/me without a token returns 401", async (t) => {
  const server = createServer();
  const port = await listen(server);
  t.after(() => server.close());

  const res = await request(port, { method: "GET", path: "/me" });
  assert.strictEqual(res.status, 401);
});

// Regression (review critical): a non-string password in valid JSON must return a
// 4xx and leave the server process alive — it previously crashed the process via
// an unhandled scrypt exception, hanging the client.
test("non-string password over HTTP returns 400 and server stays alive", async (t) => {
  const server = createServer();
  const port = await listen(server);
  t.after(() => server.close());

  const bad = await request(port, {
    method: "POST",
    path: "/login",
    body: { email: "alice@example.com", password: 123 },
  });
  assert.strictEqual(bad.status, 400);

  // The server must still handle a subsequent valid request (did not crash).
  const good = await request(port, {
    method: "POST",
    path: "/login",
    body: { email: "alice@example.com", password: "Correct1!" },
  });
  assert.strictEqual(good.status, 200);
});

test("malformed JSON body returns 400", async (t) => {
  const server = createServer();
  const port = await listen(server);
  t.after(() => server.close());

  const http = require("node:http");
  const res = await new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, method: "POST", path: "/login", headers: { "Content-Type": "application/json" } },
      (r) => {
        let raw = "";
        r.on("data", (c) => (raw += c));
        r.on("end", () => resolve({ status: r.statusCode }));
      }
    );
    req.on("error", reject);
    req.write("{ not json");
    req.end();
  });
  assert.strictEqual(res.status, 400);
});
