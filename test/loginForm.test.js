const test = require("node:test");
const assert = require("node:assert");
const { JSDOM } = require("jsdom");
const { createLoginForm } = require("../src/loginForm.js");

function mount() {
  const dom = new JSDOM("<!doctype html><html><body></body></html>");
  const { document } = dom.window;
  const form = createLoginForm(document);
  document.body.appendChild(form);
  return { dom, document, form };
}

// jsdom does not perform layout, so "visible" cannot be asserted via geometry.
// "Visible" is asserted as: the element exists, is not `hidden`, and has no display:none.
function isVisible(el) {
  return !!el && !el.hidden && el.style.display !== "none";
}

// AC1 - Email input field is visible
test("renders a visible email input", () => {
  const { form } = mount();
  const email = form.querySelector('input[type="email"]');
  assert.ok(email, "email input should exist");
  assert.ok(isVisible(email), "email input should be visible");
});

// AC2 - Password input field is visible
test("renders a visible password input", () => {
  const { form } = mount();
  const password = form.querySelector('input[type="password"]');
  assert.ok(password, "password input should exist");
  assert.ok(isVisible(password), "password input should be visible");
});

// AC3 - Submit button is visible
test("renders a visible submit button", () => {
  const { form } = mount();
  const submit =
    form.querySelector('button[type="submit"]') ||
    form.querySelector('input[type="submit"]');
  assert.ok(submit, "submit button should exist");
  assert.ok(isVisible(submit), "submit button should be visible");
});

// AC4 - "Forgot password" link is visible
test("renders a visible Forgot password link", () => {
  const { form } = mount();
  const link = Array.from(form.querySelectorAll("a")).find(
    (a) => a.textContent.trim() === "Forgot password"
  );
  assert.ok(link, "Forgot password link should exist");
  assert.ok(isVisible(link), "Forgot password link should be visible");
});

// AC5 - Clicking "Forgot password" causes no navigation or action
test("Forgot password link performs no navigation/action", () => {
  const { dom, form } = mount();
  const link = Array.from(form.querySelectorAll("a")).find(
    (a) => a.textContent.trim() === "Forgot password"
  );
  const before = dom.window.location.href;
  const event = new dom.window.MouseEvent("click", {
    bubbles: true,
    cancelable: true,
  });
  link.dispatchEvent(event);
  assert.strictEqual(
    event.defaultPrevented,
    true,
    "click should be prevented (no navigation)"
  );
  assert.strictEqual(
    dom.window.location.href,
    before,
    "location should be unchanged"
  );
});

// AC6 - Password field masks entered characters
test("password field masks input via type=password", () => {
  const { form } = mount();
  const password = form.querySelector('input[type="password"]');
  // Masking is the native behavior of type=password; jsdom does not paint,
  // so the semantic type is the correct assertion.
  assert.strictEqual(password.type, "password");
});

// A11y - each input has an associated <label> providing an accessible name.
function hasLabel(form, input) {
  if (!input || !input.id) return false;
  const label = form.querySelector(`label[for="${input.id}"]`);
  return !!label && label.textContent.trim().length > 0;
}

test("email and password inputs have associated labels", () => {
  const { form } = mount();
  const email = form.querySelector('input[type="email"]');
  const password = form.querySelector('input[type="password"]');
  assert.ok(hasLabel(form, email), "email input should have a <label for=...>");
  assert.ok(
    hasLabel(form, password),
    "password input should have a <label for=...>"
  );
});

// AC7 - Email field accepts text input of email format
test("email field accepts email-format text", () => {
  const { form } = mount();
  const email = form.querySelector('input[type="email"]');
  assert.strictEqual(email.type, "email");
  email.value = "user@example.com";
  assert.strictEqual(email.value, "user@example.com", "value should be retained");
  assert.strictEqual(email.checkValidity(), true, "valid email should pass validity");
  email.value = "not-an-email";
  assert.strictEqual(
    email.checkValidity(),
    false,
    "invalid email should fail validity"
  );
});
