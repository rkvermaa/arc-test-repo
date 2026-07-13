const http = require("node:http");
const { renderLoginPage } = require("./login-page.js");

/** URL path at which the login page is served. */
const LOGIN_PATH = "/login";

/**
 * Creates (but does not start) the HTTP server for the login page.
 *
 * Exposed as a factory so tests can bind to an ephemeral port with `listen(0)`
 * and tear the server down cleanly. Access to the login page is public: no
 * authentication is required to retrieve it.
 */
function createServer() {
  return http.createServer((req, res) => {
    const { pathname } = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);

    if (req.method === "GET" && pathname === LOGIN_PATH) {
      const body = renderLoginPage();
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": Buffer.byteLength(body),
      });
      res.end(body);
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  });
}

module.exports = { createServer, LOGIN_PATH };
