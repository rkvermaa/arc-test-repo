const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createState,
  buildAuthorizationUrl,
  exchangeCodeForTokens,
  AUTHORIZE_URL,
  CODE_EXCHANGE_URL,
} = require('../../src/bitbucket/oauth');

test('AUTHORIZE_URL and CODE_EXCHANGE_URL resolve to the real Bitbucket OAuth2 endpoints', () => {
  assert.equal(AUTHORIZE_URL, 'https://bitbucket.org/site/oauth2/authorize');
  assert.equal(CODE_EXCHANGE_URL, 'https://bitbucket.org/site/oauth2/access_token');
});

test('createState returns a non-empty unique hex string', () => {
  const a = createState();
  const b = createState();
  assert.match(a, /^[0-9a-f]+$/);
  assert.ok(a.length >= 16);
  assert.notEqual(a, b);
});

test('buildAuthorizationUrl targets Bitbucket with the OAuth query params', () => {
  const url = new URL(
    buildAuthorizationUrl({ clientId: 'cid', redirectUri: 'https://app/cb', state: 's1' }),
  );
  assert.equal(`${url.origin}${url.pathname}`, AUTHORIZE_URL);
  assert.equal(url.searchParams.get('client_id'), 'cid');
  assert.equal(url.searchParams.get('response_type'), 'code');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://app/cb');
  assert.equal(url.searchParams.get('state'), 's1');
});

test('exchangeCodeForTokens posts the auth-code grant and maps the response', async () => {
  const calls = [];
  const httpClient = {
    async postForm(url, form, auth) {
      calls.push({ url, form, auth });
      return { access_token: 'AT', refresh_token: 'RT', scopes: 'repository' };
    },
  };
  const tokens = await exchangeCodeForTokens(
    'the-code',
    { clientId: 'cid', clientSecret: 'secret', redirectUri: 'https://app/cb' },
    httpClient,
  );
  assert.deepEqual(tokens, { accessToken: 'AT', refreshToken: 'RT' });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, CODE_EXCHANGE_URL);
  assert.deepEqual(calls[0].form, {
    grant_type: 'authorization_code',
    code: 'the-code',
    redirect_uri: 'https://app/cb',
  });
  assert.deepEqual(calls[0].auth, { clientId: 'cid', clientSecret: 'secret' });
});
