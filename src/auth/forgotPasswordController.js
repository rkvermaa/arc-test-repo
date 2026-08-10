const { createResetToken, buildResetUrl } = require('./resetToken');

const NEUTRAL_MESSAGE = "If that email is registered, you'll receive a reset link";
const RESET_EMAIL_SUBJECT = 'Reset your password';

/**
 * Handle a forgot-password submission.
 *
 * The neutral response is built and returned before any user-dependent work happens: the
 * account lookup, token issuance, and mail dispatch all run in a deferred setImmediate job,
 * so the synchronous path is byte-identical for every input and account existence cannot
 * leak through the response shape, an error, or a timing difference. Failures in the
 * deferred job are logged server-side only - surfacing them to the requester would reveal
 * that the account exists.
 */
function requestPasswordReset(input, { userStore, resetTokenStore, mailer, config, logger = console }) {
  const email = input && input.email != null ? input.email : '';

  setImmediate(() => {
    try {
      const user = userStore.findByEmail(email);
      if (!user) {
        return;
      }
      const token = createResetToken();
      resetTokenStore.save(user.id, token);
      Promise.resolve(
        mailer.send({
          to: user.email,
          subject: RESET_EMAIL_SUBJECT,
          resetUrl: buildResetUrl(token, config.baseUrl),
        }),
      ).catch((err) => logger.error('password-reset email dispatch failed', err));
    } catch (err) {
      logger.error('password-reset email dispatch failed', err);
    }
  });

  return { message: NEUTRAL_MESSAGE };
}

module.exports = { NEUTRAL_MESSAGE, requestPasswordReset };
