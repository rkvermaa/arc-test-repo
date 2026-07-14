/**
 * Build a login form into the provided `document`.
 *
 * The `document` is injected (rather than using a global) so the module stays
 * pure and testable under `node --test` with jsdom.
 *
 * The returned <form> contains an email input, a password input, a submit
 * button, and a non-functional "Forgot password" link whose click is
 * intentionally inert (preventDefault, no navigation).
 *
 * @param {Document} document
 * @returns {HTMLFormElement}
 */
function createLoginForm(document) {
  const form = document.createElement("form");

  const emailLabel = document.createElement("label");
  emailLabel.setAttribute("for", "login-email");
  emailLabel.textContent = "Email";
  form.appendChild(emailLabel);

  const email = document.createElement("input");
  email.type = "email";
  email.name = "email";
  email.id = "login-email";
  form.appendChild(email);

  const passwordLabel = document.createElement("label");
  passwordLabel.setAttribute("for", "login-password");
  passwordLabel.textContent = "Password";
  form.appendChild(passwordLabel);

  const password = document.createElement("input");
  password.type = "password";
  password.name = "password";
  password.id = "login-password";
  form.appendChild(password);

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.textContent = "Log in";
  form.appendChild(submit);

  const forgot = document.createElement("a");
  forgot.href = "#";
  forgot.textContent = "Forgot password";
  // Intentionally non-functional: suppress navigation and take no action.
  forgot.addEventListener("click", (event) => {
    event.preventDefault();
  });
  form.appendChild(forgot);

  return form;
}

module.exports = { createLoginForm };
