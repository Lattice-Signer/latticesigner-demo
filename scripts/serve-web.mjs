// Minimal static server for web/, bound to localhost.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const files = {
  "/": ["web/index.html", "text/html; charset=utf-8"],
  "/dist/main.js": ["web/dist/main.js", "text/javascript"],
  "/dist/pq_account.wasm": ["web/dist/pq_account.wasm", "application/wasm"],
};
const port = Number(process.env.PORT || 4173);

createServer(async (request, response) => {
  const match = files[new URL(request.url ?? "/", "http://localhost").pathname];
  try {
    if (!match) throw new Error("unknown path");
    const body = await readFile(match[0]);
    response.writeHead(200, { "content-type": match[1] }).end(body);
  } catch {
    response.writeHead(404).end("not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
