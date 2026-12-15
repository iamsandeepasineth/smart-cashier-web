// Production web server for the built site (dist/). Started by `npm start` on Easypanel.
// No dependencies: Node's own http, fs and zlib.
//
// - Sends every other host name (the Easypanel host, www.) to https://smartcashier.online with a 301.
// - Serves only real files and pages. Unknown addresses get the 404 page with status 404.
// - Long cache for hashed /assets/ files, revalidation for HTML, robots.txt, sitemap.xml and llms.txt.
// - Brotli or gzip for text files.
//
// Settings (environment variables):
//   PORT            port to listen on (default 3000)
//   CANONICAL_HOST  the only host name the site answers on (default smartcashier.online).
//                   Set it to an empty value to turn the redirect off.
import { createServer } from "node:http";
import { readFile, readdir, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { brotliCompress, gzip, constants as zlib } from "node:zlib";
import { promisify } from "node:util";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = resolve(dirname(fileURLToPath(import.meta.url)), "dist");
const PORT = Number(process.env.PORT) || 3000;
const CANONICAL_HOST = (process.env.CANONICAL_HOST ?? "smartcashier.online").trim().toLowerCase();

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};
const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".webmanifest", ".txt", ".xml", ".svg"]);

/** Local addresses (health checks, testing on your own machine) are never redirected. */
function isLocal(host) {
  return host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[");
}

// Files never change while the server runs (a deploy restarts it), so keep what was read.
const cache = new Map();
async function load(file) {
  let entry = cache.get(file);
  if (entry === undefined) {
    try {
      const info = await stat(file);
      if (!info.isFile()) entry = null;
      else {
        const body = await readFile(file);
        entry = { body, etag: `"${createHash("sha1").update(body).digest("base64url").slice(0, 22)}"`, encoded: {} };
      }
    } catch {
      entry = null;
    }
    cache.set(file, entry);
  }
  return entry;
}

const brotliAsync = promisify(brotliCompress);
const gzipAsync = promisify(gzip);

/** Compressed copy, made once (in the background thread pool, so requests are not held up). */
function encode(entry, encoding) {
  entry.encoded[encoding] ??=
    encoding === "br"
      ? brotliAsync(entry.body, { params: { [zlib.BROTLI_PARAM_QUALITY]: 11 } })
      : gzipAsync(entry.body, { level: 9 });
  return entry.encoded[encoding];
}

function cacheControl(urlPath, ext) {
  if (urlPath.startsWith("/assets/")) return "public, max-age=31536000, immutable"; // names carry a content hash
  if (ext === ".html" || ext === ".txt" || ext === ".xml" || ext === ".json") return "no-cache";
  return "public, max-age=86400";
}

/** Maps an address path to a file inside dist/, or null if it would leave dist/ or touch a hidden file. */
function fileFor(urlPath) {
  const clean = normalize(urlPath).replace(/^([/\\])+/, "");
  if (clean.split(/[/\\]/).some((part) => part.startsWith("."))) return null;
  const file = join(DIST, clean);
  return file === DIST || file.startsWith(DIST + sep) ? file : null;
}

async function send(req, res, status, file, urlPath) {
  const entry = await load(file);
  if (!entry) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end("Server error");
    return;
  }
  const ext = extname(file).toLowerCase();
  const headers = {
    "Content-Type": TYPES[ext] ?? "application/octet-stream",
    "Cache-Control": status === 200 ? cacheControl(urlPath, ext) : "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ETag: entry.etag,
  };
  if (status === 200 && req.headers["if-none-match"] === entry.etag) {
    res.writeHead(304, headers).end();
    return;
  }
  let body = entry.body;
  if (COMPRESSIBLE.has(ext)) {
    headers.Vary = "Accept-Encoding";
    const accept = String(req.headers["accept-encoding"] ?? "");
    const encoding = /\bbr\b/.test(accept) ? "br" : /\bgzip\b/.test(accept) ? "gzip" : null;
    if (encoding && body.length > 1024) {
      body = await encode(entry, encoding);
      headers["Content-Encoding"] = encoding;
    }
  }
  headers["Content-Length"] = body.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : body);
}

function redirect(res, location) {
  res.writeHead(301, { Location: location, "Cache-Control": "public, max-age=3600" }).end();
}

const server = createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const rawUrl = req.url ?? "/";
    const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "")
      .split(",")[0]
      .trim()
      .toLowerCase()
      .replace(/:\d+$/, "");

    // One host only: the Easypanel address and www. move to the real domain, path and query kept.
    if (CANONICAL_HOST && host && host !== CANONICAL_HOST && !isLocal(host)) {
      redirect(res, `https://${CANONICAL_HOST}${rawUrl}`);
      return;
    }
    // http -> https, when the proxy in front says the visitor used plain http.
    const proto = String(req.headers["x-forwarded-proto"] ?? "").split(",")[0].trim();
    if (CANONICAL_HOST && host === CANONICAL_HOST && proto === "http") {
      redirect(res, `https://${CANONICAL_HOST}${rawUrl}`);
      return;
    }

    const q = rawUrl.indexOf("?");
    const query = q >= 0 ? rawUrl.slice(q) : "";
    let path;
    try {
      path = decodeURIComponent(q >= 0 ? rawUrl.slice(0, q) : rawUrl);
    } catch {
      path = "/\0bad";
    }
    if (!path.startsWith("/")) path = `/${path}`;

    const notFound = () =>
      send(req, res, 404, join(DIST, path === "/si" || path.startsWith("/si/") ? "si/404.html" : "404.html"), path);

    const file = path.includes("\0") ? null : fileFor(path);
    if (!file) return notFound();

    if (path.endsWith("/")) {
      const index = join(file, "index.html");
      return (await load(index)) ? send(req, res, 200, index, path) : notFound();
    }
    if (path.endsWith("/index.html")) {
      // One address per page: /pricing/index.html -> /pricing/
      return (await load(file)) ? redirect(res, path.slice(0, -"index.html".length) + query) : notFound();
    }
    if (await load(file)) return send(req, res, 200, file, path);
    // A page asked for without its trailing slash: /pricing -> /pricing/
    if (await load(join(file, "index.html"))) return redirect(res, `${path}/${query}`);
    return notFound();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  }
});

/** Reads and compresses every text file once at start, so the first visitor isn't kept waiting. */
async function warm() {
  const files = await readdir(DIST, { recursive: true });
  for (const name of files) {
    const file = join(DIST, name);
    if (!COMPRESSIBLE.has(extname(file).toLowerCase())) continue;
    const entry = await load(file);
    if (entry && entry.body.length > 1024) await Promise.all([encode(entry, "br"), encode(entry, "gzip")]);
  }
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Smart Cashier site on port ${PORT}${CANONICAL_HOST ? `, canonical host ${CANONICAL_HOST}` : ""}`);
  warm().catch((err) => console.warn("Could not pre-compress files:", err.message));
});
