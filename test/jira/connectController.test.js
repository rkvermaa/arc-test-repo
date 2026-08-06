const test = require('node:test');
const assert = require('node:assert/strict');
const {
  connectWorkspace,
  disconnectWorkspace,
  getWorkspaceJira,
  getConnectionSettings,
  ForbiddenError,
  ConnectionError,
} = require('../../src/jira/connectController');
const { createConnectionStore } = require('../../src/store/connectionStore');

const ADMIN = { id: 'u1', workspaceRoles: { w1: 'admin' } };
const MEMBER = { id: 'u2', workspaceRoles: { w1: 'member' } };
// admin of a DIFFERENT workspace - must not be able to touch w1's connection
const OTHER_WORKSPACE_ADMIN = { id: 'u3', workspaceRoles: { w2: 'admin' } };
const CREDENTIALS = { baseUrl: 'https://acme.atlassian.net', email: 'admin@acme.io', apiToken: 'secret-token' };

function okHttpClient() {
  return { async get() { return { accountId: 'acc-1', displayName: 'Ada Admin' }; } };
}
function failingHttpClient() {
  return { async get() { throw new Error('401 Unauthorized'); } };
}

// AC1 / AC2 - admin can initiate a connection; credentials are verified and persisted.
test('connectWorkspace verifies credentials, persists the connection, and masks the returned token', async () => {
  const connectionStore = createConnectionStore();
  const result = await connectWorkspace(
    ADMIN,
    { workspaceId: 'w1', credentials: CREDENTIALS },
    { connectionStore, httpClient: okHttpClient() },
  );

  assert.ok(result.connection);
  // returned view masks the secret
  assert.notEqual(result.connection.apiToken, CREDENTIALS.apiToken);
  // store holds the real, unmasked credential
  assert.equal(connectionStore.hasConnection('w1'), true);
  const stored = connectionStore.getConnection('w1');
  assert.equal(stored.baseUrl, CREDENTIALS.baseUrl);
  assert.equal(stored.email, CREDENTIALS.email);
  assert.equal(stored.apiToken, CREDENTIALS.apiToken);
  assert.equal(stored.connectedBy, ADMIN.id);
  // the verified Jira identity is recorded on the connection
  assert.equal(stored.accountId, 'acc-1');
  assert.equal(stored.displayName, 'Ada Admin');
});

// AC2 / AC5 - non-admin cannot connect and nothing is persisted.
test('connectWorkspace forbids a non-admin and persists nothing', async () => {
  const connectionStore = createConnectionStore();
  await assert.rejects(
    connectWorkspace(MEMBER, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() }),
    ForbiddenError,
  );
  assert.equal(connectionStore.hasConnection('w1'), false);
});

// AC6 - failed connection attempt surfaces an explanatory error and persists nothing.
test('connectWorkspace raises ConnectionError on a failed credential check and persists nothing', async () => {
  const connectionStore = createConnectionStore();
  await assert.rejects(
    connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: failingHttpClient() }),
    (err) => {
      assert.ok(err instanceof ConnectionError);
      assert.ok(err.message.length > 0);
      assert.match(err.message, /connect/i);
      return true;
    },
  );
  assert.equal(connectionStore.hasConnection('w1'), false);
});

// Security (SSRF) - a malicious/internal baseUrl is rejected as a ConnectionError, no outbound
// request is issued, and nothing is persisted.
test('connectWorkspace rejects an internal base URL without issuing a request and persists nothing', async () => {
  const connectionStore = createConnectionStore();
  const calls = [];
  const spyClient = {
    async get(url, auth) {
      calls.push({ url, auth });
      return { accountId: 'acc-1', displayName: 'Ada Admin' };
    },
  };
  await assert.rejects(
    connectWorkspace(
      ADMIN,
      { workspaceId: 'w1', credentials: { baseUrl: 'http://169.254.169.254', email: 'admin@acme.io', apiToken: 'tok' } },
      { connectionStore, httpClient: spyClient },
    ),
    ConnectionError,
  );
  assert.equal(calls.length, 0, 'must not issue any outbound request to an internal address');
  assert.equal(connectionStore.hasConnection('w1'), false);
});

// AC3 - once connected the Jira instance is available to all boards with no per-user auth.
test('getWorkspaceJira resolves the connection with no user argument (all boards, no per-user auth)', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });

  const forWorkspace = getWorkspaceJira({ workspaceId: 'w1' }, { connectionStore });
  assert.equal(forWorkspace.apiToken, CREDENTIALS.apiToken);

  // a board owned/viewed by a non-admin member in the same workspace resolves the same connection
  const board = { id: 'b1', workspaceId: 'w1' };
  const forBoard = getWorkspaceJira({ workspaceId: board.workspaceId }, { connectionStore });
  assert.deepEqual(forBoard, forWorkspace);
});

test('getWorkspaceJira returns null for an unconnected workspace', () => {
  const connectionStore = createConnectionStore();
  assert.equal(getWorkspaceJira({ workspaceId: 'nope' }, { connectionStore }), null);
});

// AC4 - admin can disconnect.
test('disconnectWorkspace removes the connection for an admin', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });
  const result = disconnectWorkspace(ADMIN, { workspaceId: 'w1' }, { connectionStore });
  assert.ok(result.ok);
  assert.equal(connectionStore.hasConnection('w1'), false);
});

// AC4 / AC5 - non-admin cannot disconnect and the connection remains.
test('disconnectWorkspace forbids a non-admin and leaves the connection intact', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });
  assert.throws(() => disconnectWorkspace(MEMBER, { workspaceId: 'w1' }, { connectionStore }), ForbiddenError);
  assert.equal(connectionStore.hasConnection('w1'), true);
});

// AC5 - admin can view the connection settings but the token is masked.
test('getConnectionSettings returns the connection with the token masked for an admin', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });
  const settings = getConnectionSettings(ADMIN, { workspaceId: 'w1' }, { connectionStore });
  assert.equal(settings.baseUrl, CREDENTIALS.baseUrl);
  assert.equal(settings.email, CREDENTIALS.email);
  assert.notEqual(settings.apiToken, CREDENTIALS.apiToken);
  assert.ok(settings.apiToken.length > 0);
});

test('getConnectionSettings returns null when the workspace is not connected', () => {
  const connectionStore = createConnectionStore();
  assert.equal(getConnectionSettings(ADMIN, { workspaceId: 'w1' }, { connectionStore }), null);
});

// AC5 - non-admin cannot access the connection settings.
test('getConnectionSettings forbids a non-admin', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });
  assert.throws(() => getConnectionSettings(MEMBER, { workspaceId: 'w1' }, { connectionStore }), ForbiddenError);
});

// AC5 (cross-tenant) - an admin of ANOTHER workspace cannot connect, disconnect, or view w1.
test('connectWorkspace forbids an admin of a different workspace and persists nothing', async () => {
  const connectionStore = createConnectionStore();
  await assert.rejects(
    connectWorkspace(OTHER_WORKSPACE_ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() }),
    ForbiddenError,
  );
  assert.equal(connectionStore.hasConnection('w1'), false);
});

test('disconnectWorkspace forbids an admin of a different workspace and leaves the connection intact', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });
  assert.throws(() => disconnectWorkspace(OTHER_WORKSPACE_ADMIN, { workspaceId: 'w1' }, { connectionStore }), ForbiddenError);
  assert.equal(connectionStore.hasConnection('w1'), true);
});

test('getConnectionSettings forbids an admin of a different workspace', async () => {
  const connectionStore = createConnectionStore();
  await connectWorkspace(ADMIN, { workspaceId: 'w1', credentials: CREDENTIALS }, { connectionStore, httpClient: okHttpClient() });
  assert.throws(() => getConnectionSettings(OTHER_WORKSPACE_ADMIN, { workspaceId: 'w1' }, { connectionStore }), ForbiddenError);
});
