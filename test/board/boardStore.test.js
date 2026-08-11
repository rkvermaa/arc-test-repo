const test = require('node:test');
const assert = require('node:assert/strict');
const { createBoardStore } = require('../../src/board/boardStore');
const { buildCardView } = require('../../src/board/cardView');

test('re-sync upserts by issue key and the view shows the latest Jira values', () => {
  const store = createBoardStore();
  store.upsertSyncedIssue({
    key: 'JT-42',
    summary: 'Old',
    status: 'To Do',
    assignee: 'Ana',
    priority: 'Low',
  });
  store.upsertSyncedIssue({
    key: 'JT-42',
    summary: 'New',
    status: 'Done',
    assignee: 'Ben',
    priority: 'High',
  });

  const cards = store.listCards().filter((card) => card.key === 'JT-42');
  assert.equal(cards.length, 1);
  assert.deepEqual(buildCardView(cards[0]).fields, {
    key: 'JT-42',
    summary: 'New',
    status: 'Done',
    assignee: 'Ben',
    priority: 'High',
  });
});

test('native cards are stored alongside synced cards with their own source', () => {
  const store = createBoardStore();
  store.addNativeCard({ title: 'Write docs' });
  const cards = store.listCards();
  assert.equal(cards.length, 1);
  assert.equal(cards[0].source, 'native');
  assert.equal(cards[0].title, 'Write docs');
});
