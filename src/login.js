/**
 * Login Form UI (JT-STORY-005).
 *
 * The markup is the single source of truth for the page; runtime behavior
 * (inert "Forgot password" link, submit validation) is wired up separately so
 * both the structure and the behavior are independently testable.
 */

/**
 * @returns {string} the login page markup: email + password fields, a submit
 * button, an inert "Forgot password" link, and per-field error containers.
 */
function renderLoginPage() {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Log in</title>
  </head>
  <body>
    <main>
      <form class="login-form" novalidate>
        <h1>Log in</h1>

        <div class="field">
          <label for="email">Email</label>
          <input type="email" id="email" name="email" autocomplete="email" />
          <span id="email-error" class="field-error" role="alert"></span>
        </div>

        <div class="field">
          <label for="password">Password</label>
          <input type="password" id="password" name="password" autocomplete="current-password" />
          <span id="password-error" class="field-error" role="alert"></span>
        </div>

        <button type="submit">Log in</button>

        <a href="#" class="forgot-password">Forgot password?</a>
      </form>
    </main>
  </body>
</html>`;
}

/**
 * Validate the login fields.
 *
 * @param {{ email?: string, password?: string }} values
 * @returns {{ email?: string, password?: string }} error messages keyed by field;
 * a field is absent from the result when it is valid.
 */
function validateLogin({ email, password } = {}) {
  const errors = {};
  if (!email || !String(email).trim()) {
    errors.email = "Email is required.";
  }
  if (!password || !String(password).trim()) {
    errors.password = "Password is required.";
  }
  return errors;
}

/**
 * Wire up runtime behavior on a document containing the rendered login markup.
 *
 * @param {Document} document
 */
function initLoginForm(document) {
  const forgot = document.querySelector("a.forgot-password");
  if (forgot) {
    forgot.addEventListener("click", (event) => {
      // AC5: intentionally non-functional - no navigation or action.
      event.preventDefault();
    });
  }

  const form = document.querySelector("form.login-form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = form.querySelector("#email");
    const password = form.querySelector("#password");
    const emailError = document.querySelector("#email-error");
    const passwordError = document.querySelector("#password-error");

    const errors = validateLogin({
      email: email ? email.value : "",
      password: password ? password.value : "",
    });

    if (emailError) {
      emailError.textContent = errors.email || "";
    }
    if (passwordError) {
      passwordError.textContent = errors.password || "";
    }
  });
}

module.exports = { renderLoginPage, initLoginForm, validateLogin };
