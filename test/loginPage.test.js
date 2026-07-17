const test = require("node:test");
const assert = require("node:assert");
const { renderLoginPage } = require("../src/loginPage.js");

/**
 * Extract the opening tag (e.g. `<input id="email" type="email">`) of the single
 * element carrying the given `id`, so assertions target the intended element
 * rather than matching anywhere in the document. Returns null when absent.
 */
function tagById(html, id) {
  const match = html.match(new RegExp(`<[a-zA-Z]+[^>]*\\bid="${id}"[^>]*>`));
  return match ? match[0] : null;
}

function isHidden(tag) {
  return /\btype="hidden"/.test(tag) || /\bhidden\b/.test(tag);
}

test("AC7: email field accepts input of type email", () => {
  const tag = tagById(renderLoginPage(), "email");
  assert.ok(tag, "an element with id=email should be rendered");
  assert.match(tag, /^<input\b/, "the email field should be an input element");
  assert.match(tag, /\btype="email"/, "the email input should have type=email");
});

test("AC1: email input field is visible on page load", () => {
  const html = renderLoginPage();
  const tag = tagById(html, "email");
  assert.ok(tag, "the email input should be present in the rendered page");
  assert.ok(!isHidden(tag), "the email input should not be hidden");
});

test("AC2: password input field is visible on page load", () => {
  const html = renderLoginPage();
  const tag = tagById(html, "password");
  assert.ok(tag, "the password input should be present in the rendered page");
  assert.match(tag, /^<input\b/, "the password field should be an input element");
  assert.ok(!isHidden(tag), "the password input should not be hidden");
});

test("AC6: password characters are masked (type=password)", () => {
  const tag = tagById(renderLoginPage(), "password");
  assert.ok(tag, "the password input should be present");
  assert.match(tag, /\btype="password"/, "the password input should have type=password so characters are masked");
});

test("AC3: submit button is visible on page load", () => {
  const html = renderLoginPage();
  const tag = tagById(html, "submit");
  assert.ok(tag, "the submit button should be present in the rendered page");
  assert.match(tag, /^<button\b/, "the submit control should be a button element");
  assert.match(tag, /\btype="submit"/, "the button should have type=submit");
  assert.ok(!isHidden(tag), "the submit button should not be hidden");
});

test("AC4: 'Forgot password' link is visible on page load", () => {
  const html = renderLoginPage();
  const tag = tagById(html, "forgot-password");
  assert.ok(tag, "the forgot-password link should be present in the rendered page");
  assert.match(tag, /^<a\b/, "the forgot-password control should be an anchor element");
  assert.ok(!isHidden(tag), "the forgot-password link should not be hidden");
  assert.match(html, /<a\b[^>]*\bid="forgot-password"[^>]*>\s*Forgot password\s*<\/a>/, "the anchor's visible text should be 'Forgot password'");
});

test("AC5: clicking 'Forgot password' causes no navigation or action", () => {
  const tag = tagById(renderLoginPage(), "forgot-password");
  assert.ok(tag, "the forgot-password link should be present");
  assert.ok(!/\bhref=/.test(tag), "an <a> without href is not a hyperlink, so a click performs no navigation");
  assert.ok(!/\bonclick=/i.test(tag), "the link should carry no inline click handler");
  assert.ok(!/\btarget=/.test(tag), "the link should carry no navigation target");
});
