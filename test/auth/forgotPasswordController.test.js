const test = require('node:test');
const assert = require('node:assert/strict');
const { NEUTRAL_MESSAGE, requestPasswordReset } = require('../../src/auth/forgotPasswordController');
const { createUserStore } = require('../../src/store/userStore');
const { createResetTokenStore, hashResetToken } = require('../../src/store/resetTokenStore');

const CONFIG = { baseUrl: 'https://app.example.com' };

/** Resolves after the controller's deferred dispatch job (and its microtasks) has run. */
function dispatchSettled() {
  return new Promise((resolve) => setImmediate(resolve));
}

function fakeMailer() {
  const calls = [];
  return {
    calls,
    send(mail) {
      calls.push(mail);
      return Promise.resolve();
    },
  };
}

function fakeLogger() {
  const errors = [];
  return {
    errors,
    error(...args) {
      errors.push(args);
    },
  };
}

function makeDeps({ mailer = fakeMailer(), logger = fakeLogger() } = {}) {
  const userStore = createUserStore();
  userStore.addUser({ id: 'u1', email: 'ada@example.com' });
  return { userStore, resetTokenStore: createResetTokenStore(), mailer, config: CONFIG, logger };
}

test('neutral message matches the acceptance-criteria copy verbatim', () => {
  assert.equal(NEUTRAL_MESSAGE, "If that email is registered, you'll receive a reset link");
});

test('a registered email gets the neutral message', () => {
  const deps = makeDeps();
  const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
  assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
});

test('an unregistered email gets the identical neutral message', () => {
  const deps = makeDeps();
  const result = requestPasswordReset({ email: 'stranger@example.com' }, deps);
  assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
});

test('no user-dependent work runs on the response path', async () => {
  const deps = makeDeps();
  const lookups = [];
  const realFind = deps.userStore.findByEmail;
  deps.userStore.findByEmail = (email) => {
    lookups.push(email);
    return realFind(email);
  };

  requestPasswordReset({ email: 'ada@example.com' }, deps);
  assert.equal(lookups.length, 0, 'lookup is deferred off the response path');
  assert.equal(deps.mailer.calls.length, 0, 'dispatch is deferred off the response path');

  await dispatchSettled();
  assert.equal(lookups.length, 1, 'lookup runs in the deferred job');
  assert.equal(deps.mailer.calls.length, 1, 'dispatch runs in the deferred job');
});

test('a registered email dispatches a reset email carrying a persisted token', async () => {
  const deps = makeDeps();
  requestPasswordReset({ email: 'ada@example.com' }, deps);
  await dispatchSettled();

  assert.equal(deps.mailer.calls.length, 1, 'exactly one reset email dispatched');
  const mail = deps.mailer.calls[0];
  assert.equal(mail.to, 'ada@example.com');
  assert.ok(mail.subject.length > 0, 'reset email has a subject');
  assert.ok(
    mail.resetUrl.startsWith(`${CONFIG.baseUrl}/forgot-password/reset?`),
    'reset link is absolute on the configured base URL',
  );

  const token = new URL(mail.resetUrl).searchParams.get('token');
  assert.ok(token, 'reset link carries a token');
  const record = deps.resetTokenStore.get('u1');
  assert.ok(record, 'a reset token was persisted for the user');
  assert.equal(record.tokenHash, hashResetToken(token), 'persisted hash matches the emailed token');
});

test('lookup is case- and whitespace-insensitive when dispatching', async () => {
  const deps = makeDeps();
  requestPasswordReset({ email: '  ADA@Example.com ' }, deps);
  await dispatchSettled();
  assert.equal(deps.mailer.calls.length, 1);
  assert.equal(deps.mailer.calls[0].to, 'ada@example.com');
});

test('an unregistered email dispatches nothing and persists no token', async () => {
  const deps = makeDeps();
  requestPasswordReset({ email: 'stranger@example.com' }, deps);
  await dispatchSettled();
  assert.equal(deps.mailer.calls.length, 0, 'no email dispatched');
  assert.equal(deps.resetTokenStore.get('u1'), null, 'no token persisted');
});

test('registered and unregistered responses are byte-identical with only a message key', () => {
  const registered = requestPasswordReset({ email: 'ada@example.com' }, makeDeps());
  const unregistered = requestPasswordReset({ email: 'stranger@example.com' }, makeDeps());
  assert.deepEqual(registered, unregistered);
  assert.deepEqual(Object.keys(registered), ['message']);
});

test('empty, missing, and malformed emails return the neutral message without throwing', async () => {
  for (const input of [{ email: '' }, { email: '   ' }, { email: 'not-an-email' }, {}, undefined]) {
    const deps = makeDeps();
    const result = requestPasswordReset(input, deps);
    assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
    await dispatchSettled();
    assert.equal(deps.mailer.calls.length, 0);
    assert.deepEqual(deps.logger.errors, [], 'uniform handling raises no server-side error');
  }
});

test('a mailer whose send never settles does not delay or change the response', () => {
  const deps = makeDeps({ mailer: { send: () => new Promise(() => {}) } });
  const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
  assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
});

test('a mailer whose send rejects is logged server-side with no unhandled rejection', async () => {
  const rejections = [];
  const onRejection = (reason) => rejections.push(reason);
  process.on('unhandledRejection', onRejection);
  try {
    const failure = new Error('smtp down');
    const deps = makeDeps({ mailer: { send: () => Promise.reject(failure) } });
    const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
    assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
    await dispatchSettled();
    assert.deepEqual(rejections, []);
    assert.equal(deps.logger.errors.length, 1, 'failure is logged for operators');
    assert.ok(deps.logger.errors[0].includes(failure), 'the underlying error is preserved in the log');
  } finally {
    process.off('unhandledRejection', onRejection);
  }
});

test('a mailer that throws synchronously is logged and still yields the neutral message', async () => {
  const failure = new Error('smtp down');
  const deps = makeDeps({ mailer: { send: () => { throw failure; } } });
  const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
  assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
  await dispatchSettled();
  assert.equal(deps.logger.errors.length, 1, 'failure is logged for operators');
  assert.ok(deps.logger.errors[0].includes(failure), 'the underlying error is preserved in the log');
});
