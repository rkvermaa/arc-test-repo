/**
 * Thin node:http server exposing the login endpoints. createServer() returns an
 * un-started http.Server so callers (and tests) control when/where it binds.
 */
const http = require("node:http");
const { login, authenticate } = require("./auth.js");

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      if (raw === "") return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function bearerToken(req) {
  const header = req.headers["authorization"] || "";
  const match = /^Bearer (.+)$/.exec(header);
  return match ? match[1] : null;
}

function createServer() {
  return http.createServer(async (req, res) => {
    // Defense in depth: no handler exception may escape and crash the process.
    try {
      if (req.method === "POST" && req.url === "/login") {
        let body;
        try {
          body = await readJsonBody(req);
        } catch {
          return sendJson(res, 400, { error: "Invalid JSON body" });
        }
        const result = login(body);
        return sendJson(res, result.status, result.body);
      }

      if (req.method === "GET" && req.url === "/me") {
        const result = authenticate(bearerToken(req));
        return sendJson(res, result.status, result.body);
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch {
      return sendJson(res, 500, { error: "Internal server error" });
    }
  });
}

module.exports = { createServer };
