/**
 * Renders the login page as a complete HTML document string.
 *
 * Kept as a pure function so the page's DOM structure can be asserted directly
 * from the markup, independent of the HTTP server.
 */
function renderLoginPage() {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Log in</title>
  </head>
  <body>
    <main>
      <h1>Log in</h1>
      <form method="post" action="/login">
        <div>
          <label for="email">Email</label>
          <input type="email" id="email" name="email" autocomplete="email" required />
        </div>
        <div>
          <label for="password">Password</label>
          <input type="password" id="password" name="password" autocomplete="current-password" required />
        </div>
        <button type="submit">Log in</button>
      </form>
      <a href="#" id="forgot-password">Forgot password</a>
    </main>
    <script>
      (function () {
        var link = document.getElementById("forgot-password");
        if (link) {
          link.addEventListener("click", function (event) {
            // Non-functional per the story: keep the user on the login page.
            event.preventDefault();
          });
        }
      })();
    </script>
  </body>
</html>
`;
}

module.exports = { renderLoginPage };
