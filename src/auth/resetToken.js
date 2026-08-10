const crypto = require('node:crypto');
const { FORGOT_PASSWORD_PATH } = require('./routes');

/** Random single-use token identifying a password-reset request. */
function createResetToken() {
  return crypto.randomBytes(16).toString('hex');
}

/** Absolute URL a reset email links to; consuming it is a later story. */
function buildResetUrl(token, baseUrl) {
  const url = new URL(`${FORGOT_PASSWORD_PATH}/reset`, baseUrl);
  url.searchParams.set('token', token);
  return url.toString();
}

module.exports = { createResetToken, buildResetUrl };
