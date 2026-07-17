/**
 * Thin HTTP surface over the auth logic, built on node:http (no dependencies).
 * Routes:
 *   POST /auth/login - validate credentials, return { token } or an error.
 *   GET  /auth/me    - resolve the Bearer token to its session (proves the
 *                      token works on subsequent requests, AC2).
 */
const http = require("node:http");

const { login } = require("./auth/login.js");
const sessionStore = require("./auth/sessionStore.js");

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { "content-type": "application/json" });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      if (raw === "") return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(null); // signal malformed JSON
      }
    });
    req.on("error", () => resolve(null));
  });
}

function bearerToken(req) {
  const header = req.headers["authorization"] || "";
  const match = /^Bearer (.+)$/.exec(header);
  return match ? match[1] : null;
}

function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method === "POST" && req.url === "/auth/login") {
      const parsed = await readJsonBody(req);
      if (parsed === null) {
        return sendJson(res, 400, { error: "Invalid JSON body" });
      }
      const { status, body } = login({ email: parsed.email, password: parsed.password });
      return sendJson(res, status, body);
    }

    if (req.method === "GET" && req.url === "/auth/me") {
      const session = sessionStore.getSession(bearerToken(req));
      if (!session) {
        return sendJson(res, 401, { error: "Invalid or missing token" });
      }
      return sendJson(res, 200, { userId: session.userId });
    }

    return sendJson(res, 404, { error: "Not found" });
  });
}

module.exports = { createServer };
