/**
 * Guards the authenticated area. Reads the session cookie off the request,
 * resolves it against the session store, and authorizes (200) or rejects
 * (401). This is what proves the login session persists across navigations.
 */
const { getSession } = require("./session.js");
const { SESSION_COOKIE } = require("./constants.js");

function parseCookies(header) {
  const cookies = {};
  if (typeof header !== "string") {
    return cookies;
  }
  for (const pair of header.split(";")) {
    const index = pair.indexOf("=");
    if (index === -1) {
      continue;
    }
    cookies[pair.slice(0, index).trim()] = pair.slice(index + 1).trim();
  }
  return cookies;
}

function handleProtected(req = {}) {
  const headers = req.headers || {};
  const sid = parseCookies(headers.cookie)[SESSION_COOKIE];
  const session = getSession(sid);
  if (!session) {
    return { status: 401, body: "Unauthorized" };
  }

  return { status: 200, body: "", user: { id: session.userId, email: session.email } };
}

module.exports = { handleProtected };
