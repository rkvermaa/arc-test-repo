const test = require("node:test");
const assert = require("node:assert");
const { renderLoginPage } = require("../src/loginPage.js");

// Extracts the attribute list of the first tag matching a predicate over its attrs.
function findTag(html, tagName, attrsPredicate) {
  const re = new RegExp(`<${tagName}\\b([^>]*)>`, "gi");
  let match;
  while ((match = re.exec(html)) !== null) {
    const attrs = match[1];
    if (attrsPredicate(attrs)) return attrs;
  }
  return null;
}

function isHidden(attrs) {
  return /\bhidden\b/i.test(attrs) || /\btype\s*=\s*["']hidden["']/i.test(attrs);
}

test("AC1: renders a visible email input", () => {
  const html = renderLoginPage();
  const attrs = findTag(html, "input", (a) => /\btype\s*=\s*["']email["']/i.test(a));
  assert.ok(attrs, "expected an <input type=\"email\"> in the markup");
  assert.ok(!isHidden(attrs), "email input must not be hidden");
});

test("AC2: renders a visible password input", () => {
  const html = renderLoginPage();
  const attrs = findTag(html, "input", (a) => /\btype\s*=\s*["']password["']/i.test(a));
  assert.ok(attrs, "expected an <input type=\"password\"> in the markup");
  assert.ok(!isHidden(attrs), "password input must not be hidden");
});

test("AC3: renders a visible submit button", () => {
  const html = renderLoginPage();
  const attrs = findTag(html, "button", (a) => /\btype\s*=\s*["']submit["']/i.test(a));
  assert.ok(attrs, "expected a <button type=\"submit\"> in the markup");
  assert.ok(!isHidden(attrs), "submit button must not be hidden");
});

test("AC4: renders a visible 'Forgot password' link", () => {
  const html = renderLoginPage();
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  let found = null;
  while ((match = re.exec(html)) !== null) {
    if (/forgot password/i.test(match[2])) {
      found = { attrs: match[1], text: match[2] };
      break;
    }
  }
  assert.ok(found, "expected an <a> whose text includes 'Forgot password'");
  assert.ok(!isHidden(found.attrs), "'Forgot password' link must not be hidden");
});

test("AC5: 'Forgot password' link is inert (no navigation/action)", () => {
  const html = renderLoginPage();
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match;
  let attrs = null;
  while ((match = re.exec(html)) !== null) {
    if (/forgot password/i.test(match[2])) {
      attrs = match[1];
      break;
    }
  }
  assert.ok(attrs, "expected the 'Forgot password' anchor");
  const hrefMatch = attrs.match(/\bhref\s*=\s*["']([^"']*)["']/i);
  assert.ok(hrefMatch, "anchor must have an href");
  assert.strictEqual(hrefMatch[1], "#", "href must be '#' so no navigation occurs");
  assert.ok(!/\btarget\s*=/i.test(attrs), "anchor must not open a new target");
  assert.ok(!/\bon\w+\s*=/i.test(attrs), "anchor must have no inline event handler");
});

test("AC6: password field masks entered characters", () => {
  const html = renderLoginPage();
  const attrs = findTag(html, "input", (a) => /\bid\s*=\s*["']password["']/i.test(a) || /\bname\s*=\s*["']password["']/i.test(a));
  assert.ok(attrs, "expected a password input");
  assert.ok(/\btype\s*=\s*["']password["']/i.test(attrs), "password field must have type='password' to mask input");
  assert.ok(!/\btype\s*=\s*["']text["']/i.test(attrs), "password field must not be type='text'");
});

test("AC7: email field accepts email-format input", () => {
  const html = renderLoginPage();
  const attrs = findTag(html, "input", (a) => /\btype\s*=\s*["']email["']/i.test(a));
  assert.ok(attrs, "expected the email input");
  assert.ok(!/\bdisabled\b/i.test(attrs), "email field must not be disabled");
  assert.ok(!/\breadonly\b/i.test(attrs), "email field must not be readonly");
});
