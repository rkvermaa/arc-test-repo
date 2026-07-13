/**
 * HTTP login handler modeled as a pure request->response function so it can be
 * tested without a live socket. On valid credentials it responds with a 302
 * redirect to the authenticated area; on failure it responds 401 with the
 * generic error message (never disclosing which field was wrong).
 */
const { authenticate } = require("./authenticate.js");
const { createSession } = require("./session.js");
const { AUTH_AREA_PATH, SESSION_COOKIE } = require("./constants.js");

// Accept either a pre-parsed object body or a urlencoded string body.
function parseBody(body) {
  if (body && typeof body === "object") {
    return body;
  }
  const fields = {};
  if (typeof body === "string") {
    for (const [key, value] of new URLSearchParams(body).entries()) {
      fields[key] = value;
    }
  }
  return fields;
}

function handleLogin(req = {}) {
  const { email, password } = parseBody(req.body);
  const result = authenticate(email, password);

  if (!result.ok) {
    return { status: 401, headers: {}, body: result.error };
  }

  const sid = createSession(result.user.id, { email: result.user.email });
  return {
    status: 302,
    headers: {
      Location: AUTH_AREA_PATH,
      "Set-Cookie": `${SESSION_COOKIE}=${sid}; HttpOnly; Secure; Path=/; SameSite=Lax`,
    },
    body: "",
  };
}

module.exports = { handleLogin };
