const test = require('node:test');
const assert = require('node:assert/strict');
const { getWorkspaceSettings, CONNECT_ACTION, DISCONNECT_ACTION } = require('../../src/settings/workspaceSettings');
const { createConnectionStore } = require('../../src/store/connectionStore');

const ADMIN = { id: 'u1', role: 'admin' };
const MEMBER = { id: 'u2', role: 'member' };
const CONN = { baseUrl: 'https://acme.atlassian.net', email: 'a@acme.io', apiToken: 'tok', connectedBy: 'u1' };

// AC1 - admin with no connection sees the Connect action only.
test('admin with no connection sees the Connect Jira action', () => {
  const view = getWorkspaceSettings(ADMIN, { workspaceId: 'w1', connectionStore: createConnectionStore() });
  assert.deepEqual(view.connectJiraAction, {
    id: 'connect-jira',
    label: 'Connect Jira',
    href: '/settings/jira/connect',
  });
  assert.equal(view.disconnectJiraAction, null);
});

// AC4 - admin with a connection sees the Disconnect action only.
test('admin with a connection sees the Disconnect Jira action', () => {
  const connectionStore = createConnectionStore();
  connectionStore.saveConnection('w1', CONN);
  const view = getWorkspaceSettings(ADMIN, { workspaceId: 'w1', connectionStore });
  assert.equal(view.connectJiraAction, null);
  assert.deepEqual(view.disconnectJiraAction, {
    id: 'disconnect-jira',
    label: 'Disconnect Jira',
    href: '/settings/jira/disconnect',
  });
});

// AC5 - non-admin gets no management surface, connected or not.
test('non-admin sees no management actions when unconnected', () => {
  const view = getWorkspaceSettings(MEMBER, { workspaceId: 'w1', connectionStore: createConnectionStore() });
  assert.deepEqual(view, { connectJiraAction: null, disconnectJiraAction: null });
});

test('non-admin sees no management actions when connected', () => {
  const connectionStore = createConnectionStore();
  connectionStore.saveConnection('w1', CONN);
  const view = getWorkspaceSettings(MEMBER, { workspaceId: 'w1', connectionStore });
  assert.deepEqual(view, { connectJiraAction: null, disconnectJiraAction: null });
});

test('action constants carry stable ids', () => {
  assert.equal(CONNECT_ACTION.id, 'connect-jira');
  assert.equal(DISCONNECT_ACTION.id, 'disconnect-jira');
});
