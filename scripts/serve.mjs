/**
 * Serves dist/ the way GitHub Pages does: folders answer with their
 * index.html, unknown addresses get 404.html with status 404, and text files
 * are compressed. The tests and the budget measurements run against it.
 * Run with `npm run serve` (port 4321, or PORT).
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
};
const COMPRESSED = new Set([".html", ".css", ".js", ".json", ".xml", ".txt", ".svg"]);

async function fileFor(root, pathname) {
  const wanted = path.join(root, decodeURIComponent(pathname));
  if (!wanted.startsWith(root)) return undefined;
  const info = await stat(wanted).catch(() => undefined);
  if (info?.isFile()) return wanted;
  const index = path.join(wanted, "index.html");
  const inside = pathname.endsWith("/") && (await stat(index).catch(() => undefined));
  return inside ? index : undefined;
}

export function startServer(folder, port) {
  const root = path.resolve(folder);
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const found = await fileFor(root, pathname);
    const file = found ?? path.join(root, "404.html");
    const type = path.extname(file);
    const body = await readFile(file);
    const gzip =
      COMPRESSED.has(type) && /\bgzip\b/.test(String(request.headers["accept-encoding"]));
    response.writeHead(found ? 200 : 404, {
      "Content-Type": TYPES[type] ?? "application/octet-stream",
      "Accept-Ranges": "none",
      ...(gzip ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" } : {}),
    });
    response.end(gzip ? gzipSync(body) : body);
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4321);
  await startServer(path.join(process.cwd(), "dist"), port);
  console.log(`serve: dist/ on http://127.0.0.1:${port}`);
}
