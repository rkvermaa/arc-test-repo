const { createResetToken, buildResetUrl } = require('./resetToken');

const NEUTRAL_MESSAGE = "If that email is registered, you'll receive a reset link";
const RESET_EMAIL_SUBJECT = 'Reset your password';

/**
 * Handle a forgot-password submission.
 *
 * The response is constructed once and returned unconditionally: nothing about it (shape,
 * error path, or latency) may depend on whether the email is registered. Dispatch for a
 * registered account is fire-and-forget - never awaited, errors swallowed - so account
 * existence cannot leak through the return value or a timing difference.
 */
function requestPasswordReset(input, { userStore, resetTokenStore, mailer }) {
  const response = { message: NEUTRAL_MESSAGE };

  const user = userStore.findByEmail(input && input.email != null ? input.email : '');
  if (user) {
    const token = createResetToken();
    resetTokenStore.save(user.id, token);
    try {
      Promise.resolve(mailer.send({
        to: user.email,
        subject: RESET_EMAIL_SUBJECT,
        resetUrl: buildResetUrl(token),
      })).catch(() => {});
    } catch {
      // Dispatch failures must never surface: an error here would reveal the account exists.
    }
  }

  return response;
}

module.exports = { NEUTRAL_MESSAGE, requestPasswordReset };
