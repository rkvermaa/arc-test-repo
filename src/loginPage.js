/**
 * Render the login page markup as an HTML string.
 *
 * The page provides a clear entry point to authenticate: an email field, a
 * masked password field, a submit button, and a non-functional
 * 'Forgot password' link (an anchor with no href, so a click performs no
 * navigation or action).
 *
 * @returns {string} the login page HTML markup.
 */
function renderLoginPage() {
  return `<form id="login-form">
  <h1>Log in</h1>
  <label for="email">Email</label>
  <input id="email" name="email" type="email">
  <label for="password">Password</label>
  <input id="password" name="password" type="password">
  <button id="submit" type="submit">Log in</button>
  <a id="forgot-password">Forgot password</a>
</form>`;
}

module.exports = { renderLoginPage };
