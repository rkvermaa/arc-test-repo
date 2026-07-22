const test = require("node:test");
const assert = require("node:assert");
const { JSDOM } = require("jsdom");
const { renderLoginPage, initLoginForm, validateLogin } = require("../src/login.js");

function mount() {
  return new JSDOM(renderLoginPage(), { runScripts: "outside-only" });
}

test("AC1a: login page displays a labeled email input", () => {
  const { window } = mount();
  const email = window.document.querySelector('input#email[type="email"]');
  assert.ok(email, "expected an email input with id=email and type=email");
  const label = window.document.querySelector('label[for="email"]');
  assert.ok(label, "expected a label associated with the email input");
  assert.notStrictEqual(label.textContent.trim(), "");
});

test("AC1b: login page displays a labeled password input", () => {
  const { window } = mount();
  const password = window.document.querySelector("input#password");
  assert.ok(password, "expected a password input with id=password");
  const label = window.document.querySelector('label[for="password"]');
  assert.ok(label, "expected a label associated with the password input");
  assert.notStrictEqual(label.textContent.trim(), "");
});

test("AC1c: login page displays a submit button with submit text", () => {
  const { window } = mount();
  const button = window.document.querySelector('button[type="submit"]');
  assert.ok(button, "expected a button with type=submit");
  assert.match(button.textContent, /log ?in|sign ?in|submit/i);
});

test("AC2: clicking 'Forgot password' causes no navigation or action", () => {
  const dom = mount();
  const { window } = dom;
  initLoginForm(window.document);
  const link = window.document.querySelector("a.forgot-password");
  const hrefBefore = window.location.href;
  const click = new window.Event("click", { cancelable: true, bubbles: true });
  link.dispatchEvent(click);
  assert.strictEqual(click.defaultPrevented, true, "click default must be prevented");
  assert.strictEqual(window.location.href, hrefBefore, "location must not change");
});

test("AC1d: login page displays a 'Forgot password' link", () => {
  const { window } = mount();
  const link = window.document.querySelector("a.forgot-password");
  assert.ok(link, "expected an anchor with class forgot-password");
  assert.match(link.textContent, /forgot password/i);
});

test("AC3: password field masks entered characters (type=password)", () => {
  const { window } = mount();
  const password = window.document.querySelector("#password");
  assert.strictEqual(password.getAttribute("type"), "password");
});

test("AC4 (unit): validateLogin flags a missing email", () => {
  const errors = validateLogin({ email: "", password: "some entered text" });
  assert.strictEqual(typeof errors.email, "string");
  assert.notStrictEqual(errors.email.trim(), "");
  assert.strictEqual(errors.password, undefined);
});

test("AC5 (unit): validateLogin flags a missing password", () => {
  const errors = validateLogin({ email: "a@b.com", password: "" });
  assert.strictEqual(typeof errors.password, "string");
  assert.notStrictEqual(errors.password.trim(), "");
  assert.strictEqual(errors.email, undefined);
});

test("AC5 (DOM): submitting without a password shows an error on the password field", () => {
  const { window } = mount();
  const document = window.document;
  initLoginForm(document);
  document.querySelector("#email").value = "user@example.com";
  const form = document.querySelector("#login-form");
  const submit = new window.Event("submit", { cancelable: true, bubbles: true });
  form.dispatchEvent(submit);
  assert.strictEqual(submit.defaultPrevented, true, "invalid submit must be prevented");
  const passwordError = document.querySelector("#password-error");
  assert.ok(passwordError, "expected a #password-error container");
  assert.strictEqual(passwordError.getAttribute("role"), "alert");
  assert.notStrictEqual(passwordError.textContent.trim(), "");
});

test("AC6: entered password value never appears in DOM attributes or page source", () => {
  // The meaningful guard is that the template hardcodes no value attribute on
  // #password; the serialize/attribute checks below assert (jsdom-provided)
  // non-reflection semantics and catch only a literal value="..." regression.
  assert.ok(
    !/<input[^>]*id="password"[^>]*\bvalue=/.test(renderLoginPage()),
    "template must not declare a value attribute on the password input"
  );
  const dom = mount();
  const document = dom.window.document;
  const password = document.querySelector("#password");
  const typedText = "text the user typed into the field";
  password.value = typedText;
  assert.strictEqual(
    password.getAttribute("value"),
    null,
    "password input must not reflect its value into an attribute"
  );
  assert.ok(!dom.serialize().includes(typedText), "serialized page must not leak the entered value");
  assert.ok(!document.body.innerHTML.includes(typedText), "body markup must not leak the entered value");
});

test("AC7: 'Forgot password' link is styled to appear interactive", () => {
  const { window } = mount();
  const document = window.document;
  const style = document.querySelector("style");
  assert.ok(style, "expected a <style> block in the page");
  const rule = style.textContent.match(/\.forgot-password\s*\{[^}]*\}/);
  assert.ok(rule, "expected a .forgot-password style rule");
  assert.match(rule[0], /text-decoration\s*:\s*underline|color\s*:/, "rule must declare an interactive cue");
  const link = document.querySelector("a.forgot-password");
  assert.ok(link.hasAttribute("href"), "anchor must carry an href for link affordance");
});

test("AC8: tab order follows DOM order email → password → submit → forgot link", () => {
  const { window } = mount();
  const document = window.document;
  const controls = [...document.querySelectorAll("input, button, a")];
  assert.deepStrictEqual(
    controls.map((el) => el.id || el.className),
    ["email", "password", "", "forgot-password"],
    "interactive controls must appear in top-to-bottom DOM order"
  );
  assert.strictEqual(controls[2].type, "submit");
  for (const el of controls) {
    assert.ok(
      !el.hasAttribute("tabindex"),
      `${el.outerHTML.slice(0, 40)} must rely on natural tab order (no tabindex)`
    );
  }
});

test("AC9: submit button is keyboard-accessible", () => {
  const { window } = mount();
  const document = window.document;
  initLoginForm(document);
  const button = document.querySelector('button[type="submit"]');
  assert.strictEqual(button.tagName, "BUTTON", "must be a native button, not a styled div/span");
  assert.ok(!button.disabled, "must not be disabled");
  assert.ok(!button.hasAttribute("tabindex"), "must be naturally Tab-reachable");
  button.focus();
  assert.strictEqual(document.activeElement, button, "focus() must land on the button");
  // Enter/Space on a focused submit button activates it like a click; button.click()
  // exercises that activation path (jsdom propagates it to the form's submit event).
  button.click();
  assert.notStrictEqual(document.querySelector("#email-error").textContent.trim(), "");
  assert.notStrictEqual(document.querySelector("#password-error").textContent.trim(), "");
});

test("page self-wires its behavior — no manual initLoginForm call", () => {
  // Executes the page's own inline script, exactly as a browser would.
  const dom = new JSDOM(renderLoginPage(), { runScripts: "dangerously" });
  const { window } = dom;
  const document = window.document;
  const click = new window.Event("click", { cancelable: true, bubbles: true });
  document.querySelector("a.forgot-password").dispatchEvent(click);
  assert.strictEqual(click.defaultPrevented, true, "page's own script must make the forgot link inert");
  const submit = new window.Event("submit", { cancelable: true, bubbles: true });
  document.querySelector("#login-form").dispatchEvent(submit);
  assert.strictEqual(submit.defaultPrevented, true, "page's own script must prevent default submission");
  assert.notStrictEqual(document.querySelector("#email-error").textContent.trim(), "");
  assert.notStrictEqual(document.querySelector("#password-error").textContent.trim(), "");
});

test("form declares method=post so a fallback submission never puts credentials in the URL", () => {
  const { window } = mount();
  const form = window.document.querySelector("#login-form");
  assert.strictEqual(form.getAttribute("method"), "post");
});

test("AC4 (DOM): submitting without an email shows an error on the email field", () => {
  const { window } = mount();
  const document = window.document;
  initLoginForm(document);
  document.querySelector("#password").value = "some entered text";
  const form = document.querySelector("#login-form");
  const submit = new window.Event("submit", { cancelable: true, bubbles: true });
  form.dispatchEvent(submit);
  assert.strictEqual(submit.defaultPrevented, true, "invalid submit must be prevented");
  const emailError = document.querySelector("#email-error");
  assert.ok(emailError, "expected an #email-error container");
  assert.strictEqual(emailError.getAttribute("role"), "alert");
  assert.notStrictEqual(emailError.textContent.trim(), "");
});
