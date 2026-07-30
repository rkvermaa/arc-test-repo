const { isProjectAdmin } = require('../auth/permissions');

const CONNECT_ACTION = {
  id: 'connect-bitbucket',
  label: 'Connect Bitbucket',
  href: '/settings/bitbucket/connect',
};

/** Build the project settings view-model, exposing the connect action only when allowed. */
function getProjectSettings(user, tokenStore) {
  const showAction = isProjectAdmin(user) && !tokenStore.hasBitbucketAccount(user.id);
  return { connectBitbucketAction: showAction ? { ...CONNECT_ACTION } : null };
}

module.exports = { getProjectSettings, CONNECT_ACTION };
