const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCardView } = require('../../src/board/cardView');

test('synced card view shows key, summary, status, assignee and priority', () => {
  const view = buildCardView({
    source: 'jira',
    key: 'JT-42',
    summary: 'Fix login',
    status: 'In Progress',
    assignee: 'Ana',
    priority: 'High',
  });
  assert.deepEqual(view.fields, {
    key: 'JT-42',
    summary: 'Fix login',
    status: 'In Progress',
    assignee: 'Ana',
    priority: 'High',
  });
});

test('synced card carries the Jira logo badge', () => {
  const view = buildCardView({
    source: 'jira',
    key: 'JT-42',
    summary: 'Fix login',
    status: 'In Progress',
    assignee: 'Ana',
    priority: 'High',
  });
  assert.deepEqual(view.jiraBadge, {
    id: 'jira-badge',
    icon: '/assets/jira-logo.svg',
    alt: 'Synced from Jira',
  });
});

test('native card has no Jira badge and only its own fields', () => {
  const view = buildCardView({ source: 'native', title: 'Write docs' });
  assert.equal(view.jiraBadge, null);
  assert.deepEqual(view.fields, { summary: 'Write docs' });
});

test('synced card with no assignee displays Unassigned', () => {
  const view = buildCardView({
    source: 'jira',
    key: 'JT-43',
    summary: 'Add logout',
    status: 'To Do',
    assignee: null,
    priority: 'Low',
  });
  assert.equal(view.fields.assignee, 'Unassigned');
});
