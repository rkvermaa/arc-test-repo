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

  const email = document.createElement("input");
  email.type = "email";
  email.name = "email";
  form.appendChild(email);

  const password = document.createElement("input");
  password.type = "password";
  password.name = "password";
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
