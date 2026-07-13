const test = require("node:test");
const assert = require("node:assert");
const { createSession, getSession } = require("../../src/auth/session.js");

// AC2 (foundation) — a created session can be looked up by its opaque id.
test("AC2: createSession returns an opaque id resolvable back to its user", () => {
  const sid = createSession("user-1");
  assert.strictEqual(typeof sid, "string");
  assert.ok(sid.length > 0);

  const session = getSession(sid);
  assert.strictEqual(session.userId, "user-1");
});

test("AC2: unknown session id resolves to null", () => {
  assert.strictEqual(getSession("bogus"), null);
});

test("AC2: distinct sessions get distinct ids", () => {
  const a = createSession("user-1");
  const b = createSession("user-2");
  assert.notStrictEqual(a, b);
});
