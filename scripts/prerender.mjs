// Runs after `vite build` (see "build" in package.json). It turns the one-page app into
// real HTML files, one per page and language, so search engines and AI tools that do not
// run JavaScript still read the full text, head tags and structured data.
//
//   dist/index.html, dist/si/index.html, dist/pricing/index.html, dist/si/pricing/index.html, ...
//   dist/404.html, dist/si/404.html
//   dist/robots.txt, dist/sitemap.xml, dist/llms.txt
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");

const ssr = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);
const { render, headTags, robotsTxt, sitemapXml, llmsTxt, ROUTES, LANGUAGES, FALLBACK_RELEASE, releaseFromGitHub, ENV } = ssr;

/** Latest release from GitHub, read once now so every page shows the same version. */
async function latestRelease() {
  if (!ENV.githubRepo) return FALLBACK_RELEASE;
  try {
    const headers = { Accept: "application/vnd.github+json", "User-Agent": "smart-cashier-web-build" };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/repos/${ENV.githubRepo}/releases/latest`, {
      headers,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const info = releaseFromGitHub(await res.json());
    if (!info) throw new Error("the latest release has no .exe");
    return info;
  } catch (err) {
    console.warn(`[prerender] Could not read the latest release (${err.message}). Using the releases page link.`);
    return FALLBACK_RELEASE;
  }
}

const template = await readFile(join(dist, "index.html"), "utf8");
const manifest = JSON.parse(await readFile(join(dist, ".vite", "manifest.json"), "utf8"));
const siFontCss = manifest["src/fonts-si.css"]?.file;
const assets = await readdir(join(dist, "assets"));
const heroFont = assets.find((f) => /^inter-tight-latin-wght-normal-.*\.woff2$/.test(f));

const release = await latestRelease();
const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");

function page(lang, id) {
  const extra = [];
  if (lang === "en" && heroFont) extra.push(`<link rel="preload" href="/assets/${heroFont}" as="font" type="font/woff2" crossorigin />`);
  if (lang === "si" && siFontCss) extra.push(`<link rel="stylesheet" href="/${siFontCss}" />`);
  extra.push(`<script>window.__RELEASE__=${json(release)}</script>`);

  const head = [headTags({ lang, id, release }), ...extra].join("\n    ");
  const html = template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/<!--head:start-->[\s\S]*?<!--head:end-->/, head)
    .replace("<!--app-->", render(lang, id, release));
  if (html.includes("<!--app-->") || !html.includes(`<html lang="${lang}">`)) throw new Error(`template markers missing for ${lang} ${id}`);
  return html;
}

async function write(path, content) {
  const file = join(dist, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

const pagePath = (lang, path) => (lang === "si" ? `/si${path}` : path);

let count = 0;
for (const route of ROUTES) {
  for (const lang of LANGUAGES) {
    await write(join(pagePath(lang, route.path), "index.html"), page(lang, route.id));
    count++;
  }
}
await write("404.html", page("en", "notFound"));
await write("si/404.html", page("si", "notFound"));

const today = new Date().toISOString().slice(0, 10);
await write("robots.txt", robotsTxt());
await write("sitemap.xml", sitemapXml(today));
await write("llms.txt", llmsTxt(release));

await rm(ssrDir, { recursive: true, force: true });
console.log(
  `[prerender] ${count} pages + 2 not-found pages, robots.txt, sitemap.xml, llms.txt. ` +
    `Release: ${release.version ?? "releases page link"}.`,
);
