/** In-memory store of the Bitbucket repo connected to each project, keyed by project id. */
function createRepoStore() {
  const repoByProject = new Map();
  return {
    connectRepo(projectId, { workspace, repoSlug }) {
      const record = { workspace, repoSlug, fullName: `${workspace}/${repoSlug}` };
      repoByProject.set(projectId, record);
      return record;
    },
    getRepo(projectId) {
      return repoByProject.get(projectId) || null;
    },
    hasRepo(projectId) {
      return repoByProject.has(projectId);
    },
    disconnectRepo(projectId) {
      return repoByProject.delete(projectId);
    },
  };
}

module.exports = { createRepoStore };
