const test = require('node:test');
const assert = require('node:assert/strict');
const { buildForgotPasswordView } = require('../../src/auth/forgotPasswordView');
const { FORGOT_PASSWORD_PATH } = require('../../src/auth/routes');

test('forgot-password view displays an email input field', () => {
  const view = buildForgotPasswordView();
  const emailField = view.fields.find((field) => field.name === 'email');
  assert.ok(emailField, 'view has an email field');
  assert.equal(emailField.type, 'email');
  assert.ok(emailField.label.length > 0, 'email field has a human label');
});

test('forgot-password view exposes a submit action posting to the forgot-password path', () => {
  const view = buildForgotPasswordView();
  assert.equal(view.submit.id, 'request-password-reset');
  assert.ok(view.submit.label.length > 0, 'submit action has a human label');
  assert.equal(view.submit.action, FORGOT_PASSWORD_PATH);
});
