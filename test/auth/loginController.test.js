const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {
  LOGIN_PATH,
  DASHBOARD_PATH,
  INVALID_CREDENTIALS_MESSAGE,
  getLoginPage,
  submitLogin,
} = require('../../src/auth/loginController');
const { createUserStore } = require('../../src/store/userStore');
const { createSessionStore } = require('../../src/store/sessionStore');
const { hashPassword } = require('../../src/auth/password');

// The seeded account's plaintext and a non-matching one, generated at run time so the test
// carries no hardcoded credential. `matching` logs in; `wrong` is any other value.
const matching = crypto.randomBytes(9).toString('hex');
const wrong = crypto.randomBytes(9).toString('hex');

function seededDeps() {
  const userStore = createUserStore();
  userStore.addUser({ id: 'u1', email: 'alice@example.com', passwordHash: hashPassword(matching) });
  const sessionStore = createSessionStore();
  return { userStore, sessionStore };
}

// AC1: dedicated route, email + password fields, submit action.
test('AC1: login page is reachable at a dedicated route with email, password and a submit action', () => {
  assert.equal(LOGIN_PATH, '/login');
  const page = getLoginPage();
  const email = page.fields.find((f) => f.name === 'email');
  const password = page.fields.find((f) => f.name === 'password');
  assert.equal(email.type, 'email');
  assert.equal(password.type, 'password');
  assert.equal(page.submitAction.method, 'POST');
  assert.equal(page.submitAction.href, LOGIN_PATH);
  assert.equal(page.error, null);
});

// AC2: valid credentials start a session and redirect to the dashboard/home route.
test('AC2: valid credentials start a session and redirect to the dashboard', () => {
  const deps = seededDeps();
  const result = submitLogin({ email: 'Alice@Example.com', password: matching }, deps);
  assert.equal(result.redirectTo, DASHBOARD_PATH);
  assert.ok(result.sessionId);
  assert.equal(result.error, undefined);
  assert.equal(deps.sessionStore.get(result.sessionId), 'u1');
});

// AC3: every failure mode yields one identical generic message and no session.
test('AC3: invalid credentials show a single generic message with no field-specific detail', () => {
  const wrongPassword = submitLogin({ email: 'alice@example.com', password: wrong }, seededDeps());
  const wrongEmail = submitLogin({ email: 'alise@example.com', password: matching }, seededDeps());
  const noAccount = submitLogin({ email: 'ghost@example.com', password: matching }, seededDeps());

  for (const result of [wrongPassword, wrongEmail, noAccount]) {
    assert.equal(result.error, INVALID_CREDENTIALS_MESSAGE);
    assert.equal(result.redirectTo, undefined);
    assert.equal(result.sessionId, undefined);
  }
  // All three messages are identical - guards against any field-specific leak.
  assert.deepEqual(
    [wrongPassword.error, wrongEmail.error, noAccount.error],
    [INVALID_CREDENTIALS_MESSAGE, INVALID_CREDENTIALS_MESSAGE, INVALID_CREDENTIALS_MESSAGE],
  );
});

test('AC3: a submission with the password field omitted returns the generic error, no throw', () => {
  const deps = seededDeps();
  const result = submitLogin({ email: 'alice@example.com' }, deps);
  assert.equal(result.error, INVALID_CREDENTIALS_MESSAGE);
  assert.equal(result.redirectTo, undefined);
  assert.equal(result.sessionId, undefined);
});

test('AC3: a submission with no fields at all returns the generic error, no throw', () => {
  const result = submitLogin({}, seededDeps());
  assert.equal(result.error, INVALID_CREDENTIALS_MESSAGE);
});

test('AC3: a failed login starts no session', () => {
  const deps = seededDeps();
  let created = 0;
  const original = deps.sessionStore.create;
  deps.sessionStore.create = (userId) => {
    created += 1;
    return original(userId);
  };
  submitLogin({ email: 'alice@example.com', password: wrong }, deps);
  assert.equal(created, 0);
});

// AC4: the page is viewable by unauthenticated users (no session required).
test('AC4: login page renders with no user/session argument', () => {
  const page = getLoginPage();
  assert.ok(page.fields.length >= 2);
  assert.equal(page.error, null);
});

test('AC4: login page re-renders a prior failure error without needing a session', () => {
  const page = getLoginPage({ error: INVALID_CREDENTIALS_MESSAGE });
  assert.equal(page.error, INVALID_CREDENTIALS_MESSAGE);
  assert.equal(page.action, LOGIN_PATH);
});
