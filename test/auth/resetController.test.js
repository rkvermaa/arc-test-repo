const test = require('node:test');
const assert = require('node:assert/strict');
const {
  openResetForm,
  submitReset,
  InvalidResetLinkError,
  PasswordValidationError,
  LOGIN_PATH,
} = require('../../src/auth/resetController');
const { createResetTokenStore, RESET_TOKEN_TTL_MS } = require('../../src/store/resetTokenStore');
const { createUserStore } = require('../../src/store/userStore');

const T0 = 1_700_000_000_000;

function makeDeps({ now = T0 } = {}) {
  const resetTokenStore = createResetTokenStore();
  const userStore = createUserStore();
  return { resetTokenStore, userStore, now: () => now };
}

// AC 1: the reset link in the email navigates the user to an in-app reset form

test('openResetForm returns the reset form view-model for a freshly issued token', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  assert.deepEqual(openResetForm(token, deps), { form: 'reset-password', token });
});

test('openResetForm rejects a never-issued token as unknown', () => {
  const deps = makeDeps();
  assert.throws(
    () => openResetForm('never-issued', deps),
    (err) => err instanceof InvalidResetLinkError && err.reason === 'unknown',
  );
});

// AC 2: the reset form accepts and confirms a new password

test('submitReset rejects a mismatched confirmation and leaves the token usable', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  assert.throws(
    () => submitReset(token, { password: 'a-new-password', confirmPassword: 'different' }, deps),
    PasswordValidationError,
  );
  // the user can fix the typo and resubmit with the same link
  assert.deepEqual(openResetForm(token, deps), { form: 'reset-password', token });
});

test('submitReset rejects a password shorter than 8 characters', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  assert.throws(
    () => submitReset(token, { password: 'short', confirmPassword: 'short' }, deps),
    PasswordValidationError,
  );
});

test('submitReset accepts a matching password and confirmation', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  assert.doesNotThrow(() =>
    submitReset(token, { password: 'a-new-password', confirmPassword: 'a-new-password' }, deps),
  );
});

// AC 3: valid submit updates credentials, invalidates the link, redirects to login

test('submitReset replaces the old password with the new one', () => {
  const deps = makeDeps();
  deps.userStore.setPassword('u1', 'the-old-password');
  const token = deps.resetTokenStore.issue('u1', T0);
  submitReset(token, { password: 'a-new-password', confirmPassword: 'a-new-password' }, deps);
  assert.equal(deps.userStore.verifyPassword('u1', 'a-new-password'), true);
  assert.equal(deps.userStore.verifyPassword('u1', 'the-old-password'), false);
});

test('submitReset redirects to the login page', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  const result = submitReset(
    token,
    { password: 'a-new-password', confirmPassword: 'a-new-password' },
    deps,
  );
  assert.equal(LOGIN_PATH, '/login');
  assert.deepEqual(result, { redirectTo: LOGIN_PATH });
});

test('submitReset invalidates the link in the same call, not lazily', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  submitReset(token, { password: 'a-new-password', confirmPassword: 'a-new-password' }, deps);
  assert.throws(
    () => openResetForm(token, deps),
    (err) => err instanceof InvalidResetLinkError && err.reason === 'used',
  );
});

// AC 4: an expired link (older than 1 hour) errors and does not allow a change

test('an expired link is rejected by both handlers and the password is unchanged', () => {
  const deps = makeDeps({ now: T0 + RESET_TOKEN_TTL_MS + 1 });
  deps.userStore.setPassword('u1', 'the-old-password');
  const token = deps.resetTokenStore.issue('u1', T0);

  const isExpiredError = (err) =>
    err instanceof InvalidResetLinkError &&
    err.reason === 'expired' &&
    /expired/.test(err.message);
  assert.throws(() => openResetForm(token, deps), isExpiredError);
  assert.throws(
    () => submitReset(token, { password: 'a-new-password', confirmPassword: 'a-new-password' }, deps),
    isExpiredError,
  );
  assert.equal(deps.userStore.verifyPassword('u1', 'the-old-password'), true);
  assert.equal(deps.userStore.verifyPassword('u1', 'a-new-password'), false);
});

// AC 5: a reused link errors and does not allow a change

test('a used link is rejected by both handlers and the first reset stands', () => {
  const deps = makeDeps();
  const token = deps.resetTokenStore.issue('u1', T0);
  submitReset(token, { password: 'first-new-password', confirmPassword: 'first-new-password' }, deps);

  const isUsedError = (err) =>
    err instanceof InvalidResetLinkError &&
    err.reason === 'used' &&
    /already been used/.test(err.message);
  assert.throws(
    () => submitReset(token, { password: 'second-password', confirmPassword: 'second-password' }, deps),
    isUsedError,
  );
  assert.throws(() => openResetForm(token, deps), isUsedError);
  assert.equal(deps.userStore.verifyPassword('u1', 'first-new-password'), true);
  assert.equal(deps.userStore.verifyPassword('u1', 'second-password'), false);
});

test('the used and expired errors carry distinct user-facing messages', () => {
  const deps = makeDeps();
  const usedToken = deps.resetTokenStore.issue('u1', T0);
  submitReset(usedToken, { password: 'a-new-password', confirmPassword: 'a-new-password' }, deps);

  const lateDeps = { ...deps, now: () => T0 + RESET_TOKEN_TTL_MS + 1 };
  const expiredToken = lateDeps.resetTokenStore.issue('u2', T0);

  let usedMessage;
  let expiredMessage;
  try {
    openResetForm(usedToken, deps);
  } catch (err) {
    usedMessage = err.message;
  }
  try {
    openResetForm(expiredToken, lateDeps);
  } catch (err) {
    expiredMessage = err.message;
  }
  assert.ok(usedMessage);
  assert.ok(expiredMessage);
  assert.notEqual(usedMessage, expiredMessage);
});
