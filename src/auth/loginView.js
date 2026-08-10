const { FORGOT_PASSWORD_PATH } = require('./forgotPasswordView');

/** View-model for the login page: advertises the forgot-password entry point. */
function buildLoginView() {
  return {
    forgotPassword: { id: 'forgot-password', label: 'Forgot password?', href: FORGOT_PASSWORD_PATH },
  };
}

module.exports = { buildLoginView };
