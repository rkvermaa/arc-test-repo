const test = require("node:test");
const assert = require("node:assert");
const { validateLoginForm } = require("../../src/auth/formValidation.js");

// AC5 — Empty email → inline validation on the email field, form not submitted.
test("AC5: empty email produces an inline email error and blocks submission", () => {
  const result = validateLoginForm({ email: "", password: "correct-horse" });
  assert.strictEqual(result.valid, false);
  assert.ok(
    typeof result.errors.email === "string" && result.errors.email.length > 0,
    "expected a non-empty inline message on the email field"
  );
  assert.ok(
    !("password" in result.errors),
    "password field should not be flagged when only email is empty"
  );
});

test("AC5: whitespace-only email is treated as empty", () => {
  const result = validateLoginForm({ email: "   ", password: "correct-horse" });
  assert.strictEqual(result.valid, false);
  assert.ok(result.errors.email.length > 0);
});

// AC6 — Empty password → inline validation on the password field, form not submitted.
test("AC6: empty password produces an inline password error and blocks submission", () => {
  const result = validateLoginForm({ email: "user@example.com", password: "" });
  assert.strictEqual(result.valid, false);
  assert.ok(
    typeof result.errors.password === "string" && result.errors.password.length > 0,
    "expected a non-empty inline message on the password field"
  );
  assert.ok(
    !("email" in result.errors),
    "email field should not be flagged when only password is empty"
  );
});

// AC7 — Invalid email format → inline validation on the email field, form not submitted.
test("AC7: malformed email produces an inline email error and blocks submission", () => {
  const result = validateLoginForm({ email: "not-an-email", password: "correct-horse" });
  assert.strictEqual(result.valid, false);
  assert.ok(
    typeof result.errors.email === "string" && result.errors.email.length > 0,
    "expected a non-empty inline message on the email field"
  );
});

test("AC7: well-formed email with a non-empty password is valid", () => {
  const result = validateLoginForm({ email: "user@example.com", password: "correct-horse" });
  assert.strictEqual(result.valid, true);
  assert.deepStrictEqual(result.errors, {});
});
