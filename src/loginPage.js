/**
 * Renders the login page markup as an HTML string.
 *
 * The page provides a clear entry point to authenticate: an email field, a
 * password field, a submit button, and a non-functional "Forgot password"
 * link (an anchor with no href, so it neither navigates nor scrolls, keeping
 * `role="link"` for assistive technology). There is no server, browser, or
 * DOM in this sandbox, so the smallest
 * testable unit is a pure function returning the page's HTML.
 *
 * @returns {string} the login page HTML markup
 */
function renderLoginPage() {
  return `<main>
  <form>
    <h1>Login</h1>
    <label for="email">Email</label>
    <input type="email" id="email" name="email">
    <label for="password">Password</label>
    <input type="password" id="password" name="password">
    <button type="submit">Log in</button>
    <a role="link">Forgot password</a>
  </form>
</main>`;
}

module.exports = { renderLoginPage };
