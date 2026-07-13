const test = require("node:test");
const assert = require("node:assert");
const { createServer } = require("../src/server.js");

// AC8: an unauthenticated GET of the login page URL returns the page successfully.
test("GET /login returns 200 text/html to an unauthenticated request", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/login`);
    assert.strictEqual(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /^text\/html/);
    const body = await res.text();
    assert.ok(body.length > 0, "expected a non-empty response body");
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("unknown paths return 404", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/nope`);
    assert.strictEqual(res.status, 404);
    await res.text();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
