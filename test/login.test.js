const test = require("node:test");
const assert = require("node:assert");
const { JSDOM } = require("jsdom");
const {
  renderLoginPage,
  initLoginForm,
  validateLogin,
} = require("../src/login.js");

/** Build a fresh DOM from the rendered login markup. */
function mountLoginPage() {
  const dom = new JSDOM(renderLoginPage(), { url: "https://example.test/login" });
  return dom;
}

// AC1 - email input is displayed
test("AC1: an email input field is displayed", () => {
  const { window } = mountLoginPage();
  const email = window.document.querySelector('input[type="email"]#email');
  assert.ok(email, "expected an email input with id=email");
  assert.strictEqual(email.getAttribute("name"), "email");
  const label = window.document.querySelector('label[for="email"]');
  assert.ok(label, "expected a label associated with the email input");
});

// AC2 - password input is displayed
test("AC2: a password input field is displayed", () => {
  const { window } = mountLoginPage();
  const password = window.document.querySelector("input#password");
  assert.ok(password, "expected a password input with id=password");
  assert.strictEqual(password.getAttribute("name"), "password");
  const label = window.document.querySelector('label[for="password"]');
  assert.ok(label, "expected a label associated with the password input");
});

// AC3 - submit button is displayed
test("AC3: a submit button is displayed", () => {
  const { window } = mountLoginPage();
  const submit = window.document.querySelector('button[type="submit"]');
  assert.ok(submit, "expected a submit button");
  assert.match(submit.textContent, /\S/, "submit button should have visible text");
});

// AC4 - 'Forgot password' link is displayed
test("AC4: a 'Forgot password' link is displayed", () => {
  const { window } = mountLoginPage();
  const link = window.document.querySelector("a.forgot-password");
  assert.ok(link, "expected a forgot-password anchor");
  assert.match(link.textContent, /forgot password/i);
});

// AC5 - clicking 'Forgot password' causes no navigation/action
test("AC5: clicking 'Forgot password' does not navigate or act", () => {
  const { window } = mountLoginPage();
  initLoginForm(window.document);
  const before = window.location.href;
  const link = window.document.querySelector("a.forgot-password");
  const event = new window.Event("click", { bubbles: true, cancelable: true });
  link.dispatchEvent(event);
  assert.strictEqual(event.defaultPrevented, true, "click should be prevented");
  assert.strictEqual(window.location.href, before, "location should be unchanged");
});

// AC6 - password characters are masked
test("AC6: password characters are masked", () => {
  const { window } = mountLoginPage();
  const password = window.document.querySelector("#password");
  assert.strictEqual(
    password.getAttribute("type"),
    "password",
    "password field must use type=password for masking"
  );
});

// AC7 - submitting without an email shows a validation error on the email field
test("AC7: submitting without an email shows an email validation error", () => {
  const { window } = mountLoginPage();
  const document = window.document;
  initLoginForm(document);
  document.querySelector("#email").value = "";
  document.querySelector("#password").value = "secret";
  const form = document.querySelector("form");
  const event = new window.Event("submit", { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  assert.strictEqual(event.defaultPrevented, true, "submit should be prevented");
  const error = document.querySelector("#email-error");
  assert.ok(error, "expected an email error container");
  assert.match(error.textContent, /\S/, "email error should be non-empty");
  assert.strictEqual(error.getAttribute("role"), "alert");
});

test("AC7: validateLogin flags a missing email", () => {
  const result = validateLogin({ email: "", password: "x" });
  assert.strictEqual(typeof result.email, "string");
  assert.match(result.email, /\S/);
});

// AC8 - submitting without a password shows a validation error on the password field
test("AC8: submitting without a password shows a password validation error", () => {
  const { window } = mountLoginPage();
  const document = window.document;
  initLoginForm(document);
  document.querySelector("#email").value = "user@example.com";
  document.querySelector("#password").value = "";
  const form = document.querySelector("form");
  const event = new window.Event("submit", { bubbles: true, cancelable: true });
  form.dispatchEvent(event);
  assert.strictEqual(event.defaultPrevented, true, "submit should be prevented");
  const error = document.querySelector("#password-error");
  assert.ok(error, "expected a password error container");
  assert.match(error.textContent, /\S/, "password error should be non-empty");
  assert.strictEqual(error.getAttribute("role"), "alert");
});

test("AC8: validateLogin flags a missing password", () => {
  const result = validateLogin({ email: "a@b.com", password: "" });
  assert.strictEqual(typeof result.password, "string");
  assert.match(result.password, /\S/);
});
