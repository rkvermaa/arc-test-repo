const test = require('node:test');
const assert = require('node:assert/strict');
const { createResetToken, buildResetUrl } = require('../../src/auth/resetToken');
const { FORGOT_PASSWORD_PATH } = require('../../src/auth/forgotPasswordView');

test('createResetToken returns unpredictable, distinct hex tokens', () => {
  const token = createResetToken();
  assert.match(token, /^[0-9a-f]{32,}$/);
  assert.notEqual(createResetToken(), token);
});

test('buildResetUrl embeds the token under the forgot-password path', () => {
  const url = buildResetUrl('abc123');
  assert.ok(url.startsWith(`${FORGOT_PASSWORD_PATH}/reset?`), 'url lives under the forgot-password path');
  assert.equal(new URL(url, 'https://app.local').searchParams.get('token'), 'abc123');
});
