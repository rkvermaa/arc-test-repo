const MYSELF_PATH = '/rest/api/3/myself';

// The base URL is admin-supplied (tenant-level, not infra-level, input) and is used to build an
// outbound request. Left unchecked it is an SSRF vector: an admin could point it at an internal
// address (link-local metadata, loopback, RFC1918) and use the backend as a request proxy /
// scanner. This flow targets Jira Cloud, whose instances live at `https://<site>.atlassian.net`,
// so we allowlist that host suffix over https and reject everything else BEFORE any request.
const ALLOWED_HOST_SUFFIX = '.atlassian.net';

/**
 * Validate an admin-supplied Jira base URL, returning its normalized origin. Throws if the URL
 * is unparseable, not https, or not a Jira Cloud (`*.atlassian.net`) host - closing the SSRF
 * hole before any outbound request is made.
 */
function assertAllowedBaseUrl(baseUrl) {
  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error(`invalid Jira base URL: ${baseUrl}`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Jira base URL must use https');
  }
  const host = parsed.hostname.toLowerCase();
  if (host !== 'atlassian.net' && !host.endsWith(ALLOWED_HOST_SUFFIX)) {
    throw new Error('Jira base URL must be a Jira Cloud (*.atlassian.net) address');
  }
  return parsed.origin;
}

/**
 * Verify Jira credentials via the injected httpClient by calling the `myself` endpoint.
 * The admin-supplied base URL is validated first (SSRF guard); credentials are then forwarded
 * opaquely as the auth argument, and we peel off only the identity fields we need from the
 * response. A rejection (invalid URL / bad creds / unreachable) propagates to the caller, which
 * turns it into a ConnectionError.
 */
async function verifyCredentials({ baseUrl, email, apiToken }, httpClient) {
  const origin = assertAllowedBaseUrl(baseUrl);
  const response = await httpClient.get(`${origin}${MYSELF_PATH}`, { email, apiToken });
  return { accountId: response.accountId, displayName: response.displayName };
}

module.exports = { MYSELF_PATH, verifyCredentials };
