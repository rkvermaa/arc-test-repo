const JIRA_BADGE = {
  id: 'jira-badge',
  icon: '/assets/jira-logo.svg',
  alt: 'Synced from Jira',
};

/** Build the display view-model for a board card; only Jira-synced cards get the badge. */
function buildCardView(card) {
  if (card.source !== 'jira') {
    return {
      fields: { summary: card.title },
      jiraBadge: null,
    };
  }
  return {
    fields: {
      key: card.key,
      summary: card.summary,
      status: card.status,
      assignee: card.assignee == null ? 'Unassigned' : card.assignee,
      priority: card.priority,
    },
    jiraBadge: { ...JIRA_BADGE },
  };
}

module.exports = { buildCardView, JIRA_BADGE };
