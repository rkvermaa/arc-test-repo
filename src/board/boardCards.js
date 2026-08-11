const JIRA_BADGE = { id: 'jira-badge', label: 'Jira', icon: 'jira' };

/** Build the card view-model for a single synced Jira issue item. */
function buildJiraIssueCard(item) {
  const jira = item.jira ?? {};
  return {
    kind: 'card',
    id: item.id,
    source: 'jira',
    fields: {
      key: jira.key ?? null,
      summary: jira.summary ?? null,
      status: jira.status ?? null,
      assignee: jira.assignee ?? null,
      priority: jira.priority ?? null,
      issueType: jira.issueType ?? null,
    },
    badge: { ...JIRA_BADGE },
  };
}

/** Build the card view-models for a list/board from its items. */
function buildBoardCards(items) {
  return items.map((item) =>
    item.source === 'jira'
      ? buildJiraIssueCard(item)
      : {
          kind: 'card',
          id: item.id,
          source: item.source ?? 'local',
          title: item.title ?? null,
          badge: null,
        }
  );
}

module.exports = { buildBoardCards, buildJiraIssueCard, JIRA_BADGE };
