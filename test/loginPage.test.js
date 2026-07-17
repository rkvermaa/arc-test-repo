const test = require("node:test");
const assert = require("node:assert");
const { renderLoginPage } = require("../src/loginPage.js");

// AC7 - Heading/title identifies the login entry point
test("renders a heading identifying the page as login", () => {
  const html = renderLoginPage();
  assert.match(html, /<h1[^>]*>\s*Login\s*<\/h1>/i);
});

// AC1 - Email input field is displayed
test("renders an email input with an associated label", () => {
  const html = renderLoginPage();
  assert.match(html, /<input[^>]*type="email"[^>]*>/i);
  assert.match(html, /<label[^>]*for="email"[^>]*>\s*Email\s*<\/label>/i);
});

// AC2 - Password input field is displayed
test("renders a password input with an associated label", () => {
  const html = renderLoginPage();
  assert.match(html, /<input[^>]*type="password"[^>]*>/i);
  assert.match(html, /<label[^>]*for="password"[^>]*>\s*Password\s*<\/label>/i);
});

// AC6 - Password characters are masked (native effect of type="password")
test("password field uses type=password so characters are masked", () => {
  const html = renderLoginPage();
  // The input with id="password" must be type="password", never type="text".
  assert.match(html, /<input[^>]*id="password"[^>]*>/i);
  const passwordInput = html.match(/<input[^>]*id="password"[^>]*>/i)[0];
  assert.match(passwordInput, /type="password"/i);
  assert.doesNotMatch(passwordInput, /type="text"/i);
});

// AC3 - Submit button is displayed
test("renders a submit button", () => {
  const html = renderLoginPage();
  assert.match(html, /<button[^>]*type="submit"[^>]*>\s*(Log in|Sign in)\s*<\/button>/i);
});

// AC4 - "Forgot password" link is visible
test("renders a visible 'Forgot password' link", () => {
  const html = renderLoginPage();
  assert.match(html, /<a[^>]*>\s*Forgot password\s*<\/a>/i);
});

// AC5 - Clicking "Forgot password" causes no navigation or action
test("'Forgot password' link is truly inert (no href, no handlers)", () => {
  const html = renderLoginPage();
  const anchor = html.match(/<a[^>]*>\s*Forgot password\s*<\/a>/i)[0];
  // No href at all: an anchor without href performs no navigation and,
  // unlike href="#", does not update the URL hash or scroll to top.
  assert.doesNotMatch(anchor, /href=/i);
  // No navigation/action attributes.
  assert.doesNotMatch(anchor, /onclick=/i);
  assert.doesNotMatch(anchor, /target=/i);
  // Retains link semantics for assistive technology.
  assert.match(anchor, /role="link"/i);
});
