const test = require('node:test');
const assert = require('node:assert/strict');
const { createResetToken, buildResetUrl } = require('../../src/auth/resetToken');
const { FORGOT_PASSWORD_PATH } = require('../../src/auth/routes');

test('createResetToken returns unpredictable, distinct hex tokens', () => {
  const token = createResetToken();
  assert.match(token, /^[0-9a-f]{32,}$/);
  assert.notEqual(createResetToken(), token);
});

test('buildResetUrl returns an absolute URL embedding the token under the forgot-password path', () => {
  const url = buildResetUrl('abc123', 'https://app.example.com');
  assert.ok(
    url.startsWith(`https://app.example.com${FORGOT_PASSWORD_PATH}/reset?`),
    'url is absolute on the configured base and lives under the forgot-password path',
  );
  assert.equal(new URL(url).searchParams.get('token'), 'abc123');
});
