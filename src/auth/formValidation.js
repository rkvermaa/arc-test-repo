/**
 * Client-side login form validation. The form calls this before submitting;
 * when `valid` is false the form must not be submitted to the server, and
 * `errors` carries per-field inline messages to render next to each input.
 */

// Conservative email shape: a local part, a single "@", and a dotted domain.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLoginForm({ email, password } = {}) {
  const errors = {};

  const trimmedEmail = typeof email === "string" ? email.trim() : "";
  if (trimmedEmail.length === 0) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Password is required.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

module.exports = { validateLoginForm };
