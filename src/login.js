/** Login page markup and behavior (JT-STORY-005). */

/** Returns the login page HTML string — single source of truth for the markup. */
function renderLoginPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Log in</title>
  <style>
    .forgot-password { text-decoration: underline; color: #0066cc; cursor: pointer; }
    .field-error { color: #b00020; }
  </style>
</head>
<body>
  <main>
    <h1>Log in</h1>
    <form id="login-form" novalidate>
      <div>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-error">
        <p id="email-error" class="field-error" role="alert"></p>
      </div>
      <div>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" aria-describedby="password-error">
        <p id="password-error" class="field-error" role="alert"></p>
      </div>
      <button type="submit">Log in</button>
      <a class="forgot-password" href="#">Forgot password</a>
    </form>
  </main>
</body>
</html>`;
}

/** Pure validation: returns per-field error messages for missing credentials. */
function validateLogin({ email, password }) {
  const errors = {};
  if (!email || !email.trim()) {
    errors.email = "Email is required.";
  }
  if (!password) {
    errors.password = "Password is required.";
  }
  return errors;
}

/** Wires runtime behavior onto a document containing the rendered login markup. */
function initLoginForm(document) {
  const forgotLink = document.querySelector("a.forgot-password");
  forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
  });

  const form = document.querySelector("#login-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const errors = validateLogin({
      email: document.querySelector("#email").value,
      password: document.querySelector("#password").value,
    });
    document.querySelector("#email-error").textContent = errors.email || "";
    document.querySelector("#password-error").textContent = errors.password || "";
  });
}

module.exports = { renderLoginPage, initLoginForm, validateLogin };
