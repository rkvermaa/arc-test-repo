/**
 * Renders the login page markup.
 *
 * The page presents an email field, a password field (masked by the browser
 * via type="password"), a submit button, and a non-functional
 * "Forgot password" link (href="#" with no handler, so a click does nothing).
 *
 * @returns {string} the login page HTML markup
 */
function renderLoginPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Log in</title>
</head>
<body>
  <main>
    <form class="login-form" method="post" action="#">
      <h1>Log in</h1>
      <label for="email">Email</label>
      <input type="email" name="email" id="email" autocomplete="email" required>

      <label for="password">Password</label>
      <input type="password" name="password" id="password" autocomplete="current-password" required>

      <button type="submit">Sign in</button>

      <a href="#" class="forgot-password">Forgot password</a>
    </form>
  </main>
</body>
</html>`;
}

module.exports = { renderLoginPage };
