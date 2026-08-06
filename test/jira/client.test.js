const test = require('node:test');
const assert = require('node:assert/strict');
const { verifyCredentials, MYSELF_PATH } = require('../../src/jira/client');

const CREDS = { baseUrl: 'https://acme.atlassian.net', email: 'admin@acme.io', apiToken: 'tok' };

test('verifyCredentials calls the Jira myself endpoint and maps the response', async () => {
  const calls = [];
  const httpClient = {
    async get(url, auth) {
      calls.push({ url, auth });
      return { accountId: 'acc-1', displayName: 'Ada Admin', emailAddress: 'admin@acme.io' };
    },
  };
  const identity = await verifyCredentials(CREDS, httpClient);
  assert.deepEqual(identity, { accountId: 'acc-1', displayName: 'Ada Admin' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, `${CREDS.baseUrl}${MYSELF_PATH}`);
  // credentials are forwarded opaquely as the auth argument
  assert.deepEqual(calls[0].auth, { email: CREDS.email, apiToken: CREDS.apiToken });
});

test('verifyCredentials propagates a rejection from the http client', async () => {
  const httpClient = { async get() { throw new Error('401 Unauthorized'); } };
  await assert.rejects(verifyCredentials(CREDS, httpClient), /401 Unauthorized/);
});

// SSRF guard: an admin-supplied baseUrl must be validated BEFORE any outbound request, so a
// tenant admin cannot drive server-side requests into the internal network.
const SSRF_BASE_URLS = [
  'http://169.254.169.254', // cloud metadata endpoint (link-local)
  'http://localhost:8080', // loopback / internal service
  'https://internal.example.com', // arbitrary external host that is not Jira Cloud
  'https://acme.atlassian.net@169.254.169.254/', // userinfo trick: real host is the metadata IP
  'not-a-url', // unparseable
];
for (const baseUrl of SSRF_BASE_URLS) {
  test(`verifyCredentials rejects a disallowed baseUrl and makes no request: ${baseUrl}`, async () => {
    const calls = [];
    const httpClient = { async get(url, auth) { calls.push({ url, auth }); return { accountId: 'x', displayName: 'y' }; } };
    await assert.rejects(
      verifyCredentials({ baseUrl, email: 'admin@acme.io', apiToken: 'tok' }, httpClient),
    );
    assert.equal(calls.length, 0, 'no outbound request must be made for a disallowed base URL');
  });
}

test('verifyCredentials rejects a non-https atlassian.net baseUrl without making a request', async () => {
  const calls = [];
  const httpClient = { async get(url) { calls.push(url); return { accountId: 'x', displayName: 'y' }; } };
  await assert.rejects(
    verifyCredentials({ baseUrl: 'http://acme.atlassian.net', email: 'admin@acme.io', apiToken: 'tok' }, httpClient),
  );
  assert.equal(calls.length, 0);
});
