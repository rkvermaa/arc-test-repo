const { isProjectAdmin } = require('../auth/permissions');
const { createState, buildAuthorizationUrl, exchangeCodeForTokens } = require('./oauth');

const PROJECT_SETTINGS_PATH = '/settings';

/** Raised when a caller is not permitted to run the connect flow. */
class ForbiddenError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/** Admin starts the OAuth flow: persist state, return the Bitbucket authorize redirect. */
function startConnect(user, { config, stateStore }) {
  if (!isProjectAdmin(user)) {
    throw new ForbiddenError('Only project admins can connect Bitbucket');
  }
  const state = createState();
  stateStore.save(state, user.id);
  const redirectTo = buildAuthorizationUrl({
    clientId: config.clientId,
    redirectUri: config.redirectUri,
    state,
  });
  return { redirectTo };
}

/** OAuth callback: verify state, exchange code, persist tokens, return to settings. */
async function handleCallback(user, { code, state }, { config, stateStore, tokenStore, httpClient }) {
  if (!isProjectAdmin(user)) {
    throw new ForbiddenError('Only project admins can connect Bitbucket');
  }
  const stateUserId = stateStore.consume(state);
  if (stateUserId === null || stateUserId !== user.id) {
    throw new ForbiddenError('Invalid OAuth state');
  }
  const tokens = await exchangeCodeForTokens(code, config, httpClient);
  tokenStore.saveTokens(user.id, tokens);
  return { redirectTo: PROJECT_SETTINGS_PATH };
}

module.exports = { PROJECT_SETTINGS_PATH, ForbiddenError, startConnect, handleCallback };
