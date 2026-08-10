const FORGOT_PASSWORD_PATH = '/forgot-password';

/** View-model for the forgot-password page: an email input and a submit action. */
function buildForgotPasswordView() {
  return {
    fields: [{ name: 'email', type: 'email', label: 'Email' }],
    submit: { id: 'request-password-reset', label: 'Send reset link', action: FORGOT_PASSWORD_PATH },
  };
}

module.exports = { FORGOT_PASSWORD_PATH, buildForgotPasswordView };
