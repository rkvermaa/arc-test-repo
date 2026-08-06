const MYSELF_PATH = '/rest/api/3/myself';

/**
 * Verify Jira credentials via the injected httpClient by calling the `myself` endpoint.
 * Credentials are forwarded opaquely as the auth argument; we peel off only the identity
 * fields we need from the response. A rejection (bad creds / unreachable) propagates to the
 * caller, which turns it into a ConnectionError.
 */
async function verifyCredentials({ baseUrl, email, apiToken }, httpClient) {
  const response = await httpClient.get(`${baseUrl}${MYSELF_PATH}`, { email, apiToken });
  return { accountId: response.accountId, displayName: response.displayName };
}

module.exports = { MYSELF_PATH, verifyCredentials };
