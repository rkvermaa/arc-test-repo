const RESET_FORM = 'reset-password';
const LOGIN_PATH = '/login';

const MESSAGES_BY_REASON = {
  unknown: 'This password reset link is not valid. Please request a new one.',
  expired: 'This password reset link has expired. Please request a new one.',
  used: 'This password reset link has already been used. Please request a new one.',
};

/** Raised when a reset link is unknown, expired, or already used. */
class InvalidResetLinkError extends Error {
  constructor(reason) {
    super(MESSAGES_BY_REASON[reason]);
    this.name = 'InvalidResetLinkError';
    this.reason = reason;
  }
}

/** Map a non-valid token status to the user-facing error; return the record when valid. */
function assertUsableToken(token, { resetTokenStore, now }) {
  const result = resetTokenStore.check(token, now());
  if (result.status !== 'valid') {
    throw new InvalidResetLinkError(result.status);
  }
  return result;
}

/** The emailed link's route: validate the token and return the reset form view-model. */
function openResetForm(token, deps) {
  assertUsableToken(token, deps);
  return { form: RESET_FORM, token };
}

const MIN_PASSWORD_LENGTH = 8;

/** Raised when the submitted password fails validation; the reset link stays usable. */
class PasswordValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PasswordValidationError';
  }
}

function validatePassword({ password, confirmPassword }) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new PasswordValidationError(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    );
  }
  if (password !== confirmPassword) {
    throw new PasswordValidationError('Password and confirmation do not match');
  }
}

/** The form's POST handler: validate, consume the link, update credentials, go to login. */
function submitReset(token, body, deps) {
  const { userId } = assertUsableToken(token, deps);
  validatePassword(body);
  deps.resetTokenStore.consume(token);
  deps.userStore.setPassword(userId, body.password);
  return { redirectTo: LOGIN_PATH };
}

module.exports = {
  LOGIN_PATH,
  InvalidResetLinkError,
  PasswordValidationError,
  openResetForm,
  submitReset,
};
