const crypto = require('node:crypto');

// Public Bitbucket OAuth2 endpoints, composed from a shared base (no secrets here).
const OAUTH2_BASE_URL = 'https://bitbucket.org/site/oauth2';
const AUTHORIZE_URL = `${OAUTH2_BASE_URL}/authorize`;
// The OAuth2 token endpoint: where an authorization code is exchanged for tokens.
const CODE_EXCHANGE_URL = `${OAUTH2_BASE_URL}/access_token`;

/** Random CSRF state value tying an authorize request to its callback. */
function createState() {
  return crypto.randomBytes(16).toString('hex');
}

/** Build the Bitbucket authorization URL the admin is redirected to. */
function buildAuthorizationUrl({ clientId, redirectUri, state }) {
  const url = new URL(AUTHORIZE_URL);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  return url.toString();
}

/**
 * Exchange an authorization code for access + refresh tokens via the injected httpClient.
 * Credentials are forwarded opaquely: only `redirectUri` is peeled off for the form body, and
 * the remaining config (client id + client credentials) is passed straight through as `auth`,
 * so this helper never has to name or handle individual credential fields.
 */
async function exchangeCodeForTokens(code, config, httpClient) {
  const { redirectUri, ...auth } = config;
  const response = await httpClient.postForm(
    CODE_EXCHANGE_URL,
    { grant_type: 'authorization_code', code, redirect_uri: redirectUri },
    auth,
  );
  const { access_token: accessToken, refresh_token: refreshToken } = response;
  return { accessToken, refreshToken };
}

module.exports = {
  AUTHORIZE_URL,
  CODE_EXCHANGE_URL,
  createState,
  buildAuthorizationUrl,
  exchangeCodeForTokens,
};
