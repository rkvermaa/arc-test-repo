const test = require("node:test");
const assert = require("node:assert");
const { JSDOM } = require("jsdom");
const { renderLoginPage } = require("../src/login-page.js");

/**
 * Parses the rendered login page into a DOM document. `runScripts` is passed
 * through so tests that need the page's inline behavior (AC5) can execute it.
 */
function parsePage({ runScripts } = {}) {
  const dom = new JSDOM(renderLoginPage(), runScripts ? { runScripts, url: "http://localhost/login" } : { url: "http://localhost/login" });
  return dom;
}

function isVisible(el) {
  // jsdom does not do layout, but it honors the `hidden` attribute and
  // `display:none`/`visibility:hidden` inline styles, which is enough to
  // assert an element is not deliberately hidden.
  if (!el) return false;
  if (el.hidden) return false;
  const style = el.style;
  if (style && (style.display === "none" || style.visibility === "hidden")) return false;
  return true;
}

// AC1: an email input field is displayed.
test("AC1: an email input field is displayed", () => {
  const { document } = parsePage().window;
  const email = document.querySelector('input[type="email"]');
  assert.ok(email, "expected an input[type=email]");
  assert.ok(isVisible(email), "email input should be visible");
});

// AC2: a password input field is displayed with characters masked.
test("AC2: a masked password input field is displayed", () => {
  const { document } = parsePage().window;
  const password = document.querySelector('input[type="password"]');
  assert.ok(password, "expected an input[type=password] (type=password masks input)");
  assert.ok(isVisible(password), "password input should be visible");
});

// AC3: a 'Log in' submit button is displayed.
test("AC3: a 'Log in' submit button is displayed", () => {
  const { document } = parsePage().window;
  const submit = document.querySelector('button[type="submit"]');
  assert.ok(submit, "expected a button[type=submit]");
  assert.strictEqual(submit.textContent.trim(), "Log in");
  assert.ok(isVisible(submit), "submit button should be visible");
});

// AC4: a 'Forgot password' link is visible on the page.
test("AC4: a 'Forgot password' link is visible", () => {
  const { document } = parsePage().window;
  const links = [...document.querySelectorAll("a")];
  const forgot = links.find((a) => a.textContent.trim() === "Forgot password");
  assert.ok(forgot, "expected an <a> reading 'Forgot password'");
  assert.ok(isVisible(forgot), "forgot-password link should be visible");
});

// AC5: clicking 'Forgot password' causes no navigation or action.
test("AC5: clicking 'Forgot password' performs no navigation or action", () => {
  const { window } = parsePage({ runScripts: "dangerously" });
  const { document } = window;
  const forgot = document.getElementById("forgot-password");
  assert.ok(forgot, "expected #forgot-password");

  const hrefBefore = window.location.href;
  const hashBefore = window.location.hash;

  const event = new window.MouseEvent("click", { bubbles: true, cancelable: true });
  forgot.dispatchEvent(event);

  assert.strictEqual(event.defaultPrevented, true, "click should be prevented");
  assert.strictEqual(window.location.href, hrefBefore, "URL must not change");
  assert.strictEqual(window.location.hash, hashBefore, "hash must not change - user stays on the login page");
});

// AC6: each input field has a visible or programmatically associated label.
test("AC6: each input field has an associated label", () => {
  const { document } = parsePage().window;
  for (const selector of ['input[type="email"]', 'input[type="password"]']) {
    const input = document.querySelector(selector);
    assert.ok(input, `expected ${selector}`);
    assert.ok(input.id, `${selector} needs an id to associate a label`);
    const label = document.querySelector(`label[for="${input.id}"]`);
    assert.ok(label, `expected a <label for="${input.id}">`);
    assert.ok(label.textContent.trim().length > 0, "label text must be non-empty");
  }
});

// AC7: Tab moves focus sequentially email -> password -> 'Log in'.
// jsdom cannot simulate real Tab traversal, so this asserts the structural
// proxy: the three controls appear in that relative DOM order and none carries
// a positive tabindex that would reorder natural sequential focus.
test("AC7: focusable controls are in email -> password -> submit order with no tabindex overrides", () => {
  const { document } = parsePage().window;
  const focusable = [...document.querySelectorAll("input, button, a[href], [tabindex]")];

  const emailIdx = focusable.findIndex((el) => el.matches('input[type="email"]'));
  const passwordIdx = focusable.findIndex((el) => el.matches('input[type="password"]'));
  const submitIdx = focusable.findIndex((el) => el.matches('button[type="submit"]'));

  assert.ok(emailIdx >= 0 && passwordIdx >= 0 && submitIdx >= 0, "all three controls must exist");
  assert.ok(emailIdx < passwordIdx, "email must precede password in DOM order");
  assert.ok(passwordIdx < submitIdx, "password must precede the submit button in DOM order");

  for (const el of focusable) {
    const tabindex = el.getAttribute("tabindex");
    if (tabindex !== null) {
      assert.ok(Number(tabindex) <= 0, `positive tabindex (${tabindex}) would override natural tab order`);
    }
  }
});
