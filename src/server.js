/**
 * Thin HTTP surface over the auth logic. Built on node:http, no dependencies.
 *
 * Routes:
 *   POST /auth/login - validate credentials, return a session token.
 *   GET  /auth/me    - resolve the Bearer token to the authenticated userId.
 */
const http = require("node:http");

const { login } = require("./auth/login.js");
const sessionStore = require("./auth/sessionStore.js");

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(payload);
}

// Read and JSON-parse the request body. Rejects on invalid JSON.
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("error", reject);
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (raw === "") {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
  });
}

function bearerToken(req) {
  const header = req.headers["authorization"] || "";
  const match = /^Bearer (.+)$/.exec(header);
  return match ? match[1] : null;
}

async function handleLogin(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: "Invalid JSON body" });
    return;
  }
  const email = body && typeof body.email === "string" ? body.email : "";
  const password = body && typeof body.password === "string" ? body.password : "";
  const result = login({ email, password });
  sendJson(res, result.status, result.body);
}

function handleMe(req, res) {
  const token = bearerToken(req);
  const session = sessionStore.getSession(token);
  if (!session) {
    sendJson(res, 401, { error: "Invalid or missing token" });
    return;
  }
  sendJson(res, 200, { userId: session.userId });
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/auth/login") {
      handleLogin(req, res);
      return;
    }
    if (req.method === "GET" && req.url === "/auth/me") {
      handleMe(req, res);
      return;
    }
    sendJson(res, 404, { error: "Not found" });
  });
}

module.exports = { createServer };
