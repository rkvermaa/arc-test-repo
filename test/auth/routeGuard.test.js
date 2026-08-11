const test = require('node:test');
const assert = require('node:assert/strict');
const {
  LOGIN_PATH,
  DASHBOARD_PATH,
  guardRoute,
  resolveLoginRedirect,
} = require('../../src/auth/routeGuard');

const PROTECTED = ['/settings', '/dashboard'];

test('unauthenticated access to a protected route redirects to login', () => {
  const result = guardRoute('/settings', null, { protectedRoutes: PROTECTED });
  assert.equal(result.allow, false);
  const url = new URL(result.redirectTo, 'https://app');
  assert.equal(url.pathname, LOGIN_PATH);
  assert.equal(url.searchParams.get('next'), '/settings');
});

test('undefined session is treated the same as null', () => {
  const result = guardRoute('/settings', undefined, { protectedRoutes: PROTECTED });
  assert.equal(result.allow, false);
  const url = new URL(result.redirectTo, 'https://app');
  assert.equal(url.pathname, LOGIN_PATH);
});

test('after login the user lands on the originally requested route', () => {
  assert.equal(resolveLoginRedirect('/settings'), '/settings');
});

test('after login the user lands on the dashboard when no route was requested', () => {
  assert.equal(resolveLoginRedirect(undefined), DASHBOARD_PATH);
  assert.equal(resolveLoginRedirect(''), DASHBOARD_PATH);
});

test('the next param produced by guardRoute round-trips through resolveLoginRedirect', () => {
  const result = guardRoute('/settings', null, { protectedRoutes: PROTECTED });
  const url = new URL(result.redirectTo, 'https://app');
  assert.equal(resolveLoginRedirect(url.searchParams.get('next')), '/settings');
});

test('authenticated users are not redirected on protected routes', () => {
  const result = guardRoute('/settings', { userId: 'u1' }, { protectedRoutes: PROTECTED });
  assert.equal(result.allow, true);
  assert.equal('redirectTo' in result, false);
});

test('public routes pass through without a session', () => {
  const result = guardRoute('/login', null, { protectedRoutes: PROTECTED });
  assert.equal(result.allow, true);
  assert.equal('redirectTo' in result, false);
});

test('unsafe next values fall back to the dashboard (open-redirect guard)', () => {
  assert.equal(resolveLoginRedirect('//evil.com'), DASHBOARD_PATH);
  assert.equal(resolveLoginRedirect('/\\evil.com'), DASHBOARD_PATH);
  assert.equal(resolveLoginRedirect('https://evil.com'), DASHBOARD_PATH);
});
