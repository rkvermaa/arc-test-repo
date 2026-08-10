const crypto = require('node:crypto');
const { FORGOT_PASSWORD_PATH } = require('./forgotPasswordView');

/** Random single-use token identifying a password-reset request. */
function createResetToken() {
  return crypto.randomBytes(16).toString('hex');
}

/** Relative URL a reset email links to; consuming it is a later story. */
function buildResetUrl(token) {
  return `${FORGOT_PASSWORD_PATH}/reset?token=${encodeURIComponent(token)}`;
}

module.exports = { createResetToken, buildResetUrl };
