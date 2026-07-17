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

// Reject bodies larger than this to bound memory on the public login endpoint.
const MAX_BODY_BYTES = 1024 * 1024; // 1MB

// Sentinel error so callers can distinguish "too large" from "malformed JSON".
class PayloadTooLargeError extends Error {}

// Read and JSON-parse the request body. Rejects on invalid JSON, and on bodies
// exceeding MAX_BODY_BYTES (with a PayloadTooLargeError).
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on("data", (chunk) => {
      if (tooLarge) {
        // Keep draining but discard so memory stays bounded and the socket can
        // still flush the 413 response instead of being reset.
        return;
      }
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        reject(new PayloadTooLargeError());
        return;
      }
      chunks.push(chunk);
    });
    req.on("error", reject);
    req.on("end", () => {
      if (tooLarge) {
        return;
      }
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
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      sendJson(res, 413, { error: "Request body too large" });
      return;
    }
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
