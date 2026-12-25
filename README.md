# Smart Cashier website

The website for Smart Cashier POS (https://smartcashier.online), built with React, Vite, TypeScript
and Tailwind CSS v4. Every page is prerendered to plain HTML at build time, in English (`/`) and
Sinhala (`/si/`), so search engines and AI tools read the full text without running JavaScript.

## Setup

```bash
npm install
cp .env.example .env   # then fill in your values
npm run dev            # local preview at http://localhost:5173
```

## Settings (`.env`)

| Variable | What it does |
|---|---|
| `VITE_WHATSAPP_NUMBER` | WhatsApp Business number, digits only, e.g. `94721251002` |
| `VITE_CONTACT_PHONE` | Phone numbers shown in the footer and on the contact page, separated by commas (hidden if empty) |
| `VITE_CONTACT_EMAIL` | Email shown in the footer (hidden if empty) |
| `VITE_GITHUB_REPO` | Public releases repo. The site links the latest `.exe` automatically |
| `VITE_DOWNLOAD_URL` | Fallback download link if the GitHub lookup fails |
| `VITE_RELEASES_PAGE_URL` | Link for "All releases" |
| `VITE_BASE_PATH` | `/` when the site is at the root of its domain |
| `VITE_SITE_URL` | The site's only public address. Empty means `https://smartcashier.online` |

These values are built into the public JavaScript, so never put passwords or tokens in `.env`.
Because the values are baked in at build time, run `npm run build` again after changing `.env`.

## Content

- **Text, both languages:** `src/i18n/en.json` and `src/i18n/si.json` (same keys in both).
  Page titles and descriptions are `meta` (home page) and `pages.<page>.title/description`.
  Keep titles at 60 characters or less and descriptions at 155 or less; `npm test` checks this.
- **FAQ:** `faq.items` in the language files. Which questions each page shows: `PAGE_FAQ` in
  `src/lib/content.ts`. The FAQ structured data is made from the same text.
- **Prices:** `src/config/pricing.ts`. The calculator, the price list, the FAQ, the structured data
  and `llms.txt` all read it. Run `npm test` after changing them.
- **Pages:** `src/config/routes.ts`. A `draft` page is built but hidden from search engines
  (`noindex`), left out of the sitemap and not linked. Replace its `TODO (owner)` text, then set it to `live`.
- **Brand facts for search engines and AI tools:** `src/config/site.ts`.
- **Demo videos:** `src/config/videos.ts`. The section is hidden while the list is empty.
- **Demo picture for readers without JavaScript:** `public/demo-screen.webp`. Remake it if the demo changes.

## Build

```bash
npm run build   # type check, build the app, prerender every page into dist/
npm start       # serve dist/ at http://localhost:3000 (PORT=4173 npm start for another port)
```

`npm run build` does three things:

1. `vite build` builds the browser app.
2. `vite build --ssr src/entry-server.tsx` builds a copy that runs in Node.
3. `scripts/prerender.mjs` reads the latest release from GitHub, then writes the HTML of every
   page in both languages, the 404 pages, `robots.txt`, `sitemap.xml` and `llms.txt`.

The download version and size are read when the site is built, and the browser checks GitHub again
for a newer release. Rebuild after a release so the HTML shows the new version too.

## Deploy (Easypanel)

Easypanel builds with Nixpacks (`nixpacks.toml`) and runs `npm start`, which starts `server.mjs`.
The server:

- redirects every other host name (the Easypanel address, `www.`) to `https://smartcashier.online` with a 301,
- answers unknown addresses with the 404 page and status 404,
- caches `/assets/` files for a year and makes browsers recheck HTML, `robots.txt`, `sitemap.xml` and `llms.txt`,
- compresses text files with Brotli or gzip.

Set `CANONICAL_HOST` to change the main host name, or to an empty value to turn the redirect off.
See `DEPLOY_NOTES.md` for the Easypanel, DNS and Search Console steps.
