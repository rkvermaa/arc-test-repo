const test = require('node:test');
const assert = require('node:assert/strict');
const { buildBoardCards, JIRA_BADGE } = require('../../src/board/boardCards');

const jiraItem = (id, key) => ({
  id,
  source: 'jira',
  jira: {
    key,
    summary: 'Fix login',
    status: 'In Progress',
    assignee: 'Ravi',
    priority: 'High',
    issueType: 'Bug',
  },
});

test('a Jira card exposes key, summary, status, assignee, priority and issue type', () => {
  const [card] = buildBoardCards([jiraItem('item-1', 'JT-42')]);
  assert.deepEqual(card.fields, {
    key: 'JT-42',
    summary: 'Fix login',
    status: 'In Progress',
    assignee: 'Ravi',
    priority: 'High',
    issueType: 'Bug',
  });
});

test('missing optional Jira values render as null, keys still present', () => {
  const [card] = buildBoardCards([
    {
      id: 'item-3',
      source: 'jira',
      jira: { key: 'JT-7', summary: 'Unassigned task', status: 'To Do', issueType: 'Task' },
    },
  ]);
  assert.deepEqual(card.fields, {
    key: 'JT-7',
    summary: 'Unassigned task',
    status: 'To Do',
    assignee: null,
    priority: null,
    issueType: 'Task',
  });
});

test('a Jira card carries the Jira badge', () => {
  const [card] = buildBoardCards([jiraItem('item-1', 'JT-42')]);
  assert.deepEqual(card.badge, JIRA_BADGE);
  assert.notEqual(card.badge, JIRA_BADGE);
});

test('each synced Jira issue produces its own card', () => {
  const cards = buildBoardCards([jiraItem('item-1', 'JT-41'), jiraItem('item-2', 'JT-42')]);
  assert.equal(cards.length, 2);
  for (const card of cards) {
    assert.equal(card.kind, 'card');
  }
  assert.equal(cards[0].id, 'item-1');
  assert.equal(cards[1].id, 'item-2');
});

test('non-Jira items produce cards without the Jira badge', () => {
  const cards = buildBoardCards([
    jiraItem('item-1', 'JT-42'),
    { id: 'item-2', title: 'Local task' },
  ]);
  assert.deepEqual(cards[0].badge, JIRA_BADGE);
  assert.equal(cards[1].badge, null);
  assert.notEqual(cards[1].source, 'jira');
});

test('a mixed list keeps one card per item in input order', () => {
  const cards = buildBoardCards([
    { id: 'local-a', title: 'Local A' },
    jiraItem('item-1', 'JT-42'),
    { id: 'local-b', title: 'Local B' },
  ]);
  assert.equal(cards.length, 3);
  assert.deepEqual(cards.map((c) => c.id), ['local-a', 'item-1', 'local-b']);
  const badged = cards.filter((c) => c.badge !== null);
  assert.equal(badged.length, 1);
  assert.equal(badged[0], cards[1]);
});
