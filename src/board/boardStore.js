/** In-memory board store; synced Jira cards are keyed by issue key so a re-sync upserts. */
function createBoardStore() {
  const syncedByKey = new Map();
  const nativeCards = [];
  return {
    upsertSyncedIssue({ key, summary, status, assignee, priority }) {
      syncedByKey.set(key, { source: 'jira', key, summary, status, assignee, priority });
    },
    addNativeCard({ title }) {
      nativeCards.push({ source: 'native', title });
    },
    listCards() {
      return [...syncedByKey.values(), ...nativeCards];
    },
  };
}

module.exports = { createBoardStore };
