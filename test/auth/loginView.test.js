const test = require('node:test');
const assert = require('node:assert/strict');
const { buildLoginView } = require('../../src/auth/loginView');
const { FORGOT_PASSWORD_PATH } = require('../../src/auth/forgotPasswordView');

test('forgot-password path constant is /forgot-password', () => {
  assert.equal(FORGOT_PASSWORD_PATH, '/forgot-password');
});

test('login view exposes a forgot-password entry point', () => {
  const view = buildLoginView();
  assert.ok(view.forgotPassword, 'login view has a forgotPassword entry');
  assert.equal(view.forgotPassword.id, 'forgot-password');
  assert.ok(view.forgotPassword.label.length > 0, 'entry point has a human label');
  assert.equal(view.forgotPassword.href, FORGOT_PASSWORD_PATH);
});
