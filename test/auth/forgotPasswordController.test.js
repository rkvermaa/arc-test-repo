const test = require('node:test');
const assert = require('node:assert/strict');
const { NEUTRAL_MESSAGE, requestPasswordReset } = require('../../src/auth/forgotPasswordController');
const { createUserStore } = require('../../src/store/userStore');
const { createResetTokenStore } = require('../../src/store/resetTokenStore');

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

function makeDeps({ mailer = fakeMailer() } = {}) {
  const userStore = createUserStore();
  userStore.addUser({ id: 'u1', email: 'ada@example.com' });
  return { userStore, resetTokenStore: createResetTokenStore(), mailer };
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

test('a registered email dispatches a reset email carrying a persisted token', () => {
  const deps = makeDeps();
  requestPasswordReset({ email: 'ada@example.com' }, deps);

  assert.equal(deps.mailer.calls.length, 1, 'exactly one reset email dispatched');
  const mail = deps.mailer.calls[0];
  assert.equal(mail.to, 'ada@example.com');
  assert.ok(mail.subject.length > 0, 'reset email has a subject');

  const token = deps.resetTokenStore.get('u1');
  assert.ok(token, 'a reset token was persisted for the user');
  assert.ok(mail.resetUrl.includes(token), 'reset link carries the persisted token');
});

test('lookup is case- and whitespace-insensitive when dispatching', () => {
  const deps = makeDeps();
  requestPasswordReset({ email: '  ADA@Example.com ' }, deps);
  assert.equal(deps.mailer.calls.length, 1);
  assert.equal(deps.mailer.calls[0].to, 'ada@example.com');
});

test('an unregistered email dispatches nothing and persists no token', () => {
  const deps = makeDeps();
  requestPasswordReset({ email: 'stranger@example.com' }, deps);
  assert.equal(deps.mailer.calls.length, 0, 'no email dispatched');
  assert.equal(deps.resetTokenStore.get('u1'), null, 'no token persisted');
});

test('registered and unregistered responses are byte-identical with only a message key', () => {
  const registered = requestPasswordReset({ email: 'ada@example.com' }, makeDeps());
  const unregistered = requestPasswordReset({ email: 'stranger@example.com' }, makeDeps());
  assert.deepEqual(registered, unregistered);
  assert.deepEqual(Object.keys(registered), ['message']);
});

test('empty, missing, and malformed emails return the neutral message without throwing', () => {
  for (const input of [{ email: '' }, { email: '   ' }, { email: 'not-an-email' }, {}, undefined]) {
    const deps = makeDeps();
    const result = requestPasswordReset(input, deps);
    assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
    assert.equal(deps.mailer.calls.length, 0);
  }
});

test('a mailer whose send never settles does not delay or change the response', () => {
  const deps = makeDeps({ mailer: { send: () => new Promise(() => {}) } });
  const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
  assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
});

test('a mailer whose send rejects causes no unhandled rejection and the neutral message', async () => {
  const rejections = [];
  const onRejection = (reason) => rejections.push(reason);
  process.on('unhandledRejection', onRejection);
  try {
    const deps = makeDeps({ mailer: { send: () => Promise.reject(new Error('smtp down')) } });
    const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
    assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepEqual(rejections, []);
  } finally {
    process.off('unhandledRejection', onRejection);
  }
});

test('a mailer that throws synchronously still yields the neutral message', () => {
  const deps = makeDeps({ mailer: { send: () => { throw new Error('smtp down'); } } });
  const result = requestPasswordReset({ email: 'ada@example.com' }, deps);
  assert.deepEqual(result, { message: NEUTRAL_MESSAGE });
});
