# Deploy notes: SEO changes

Steps to put the SEO changes live on https://smartcashier.online and check them.
The code does its part. The steps below need Easypanel, DNS or Google access.

## 1. Deploy

Deploy this branch on Easypanel as before. Nothing changes in the app settings:

- Build: Nixpacks runs `npm ci --include=dev`, then `npm run build`.
- Start: `npm start`, which now runs `node server.mjs` and no longer runs `serve`. It listens on `PORT` (default 3000), the same as before.
- Optional: set `CANONICAL_HOST` only if the main domain changes. It defaults to `smartcashier.online`.

The build reads the latest release from GitHub. If a build ever logs
`Could not read the latest release`, the page links to the releases page instead. Rebuild
to fix it. If the limit on anonymous GitHub requests is the cause, set a `GITHUB_TOKEN` build variable.

## 2. One host only (Task 0)

The server redirects any host name other than `smartcashier.online` to it with a 301.
The path and query are kept. Easypanel must still send those host names to the app:

1. **DNS**: add a record for `www`: a `CNAME` to `smartcashier.online`, or the same `A` record as the apex.
2. **Easypanel → the app → Domains**:
   - Keep `smartcashier.online` with HTTPS on.
   - Add `www.smartcashier.online`, HTTPS on, pointing to the same app and port.
   - Keep the `pos-pos-web.8rlzl4.easypanel.host` domain attached. The app now answers it with a 301.

## 3. Check after deploy

```bash
curl -sI "https://pos-pos-web.8rlzl4.easypanel.host/pricing?x=1"   # 301, location: https://smartcashier.online/pricing?x=1
curl -sI https://www.smartcashier.online/                           # 301 to https://smartcashier.online/
curl -sI http://smartcashier.online/                                # 301 to https://
curl -sI https://smartcashier.online/                               # 200
curl -sI https://smartcashier.online/robots.txt                     # 200, content-type: text/plain
curl -s  https://smartcashier.online/sitemap.xml | head -1          # <?xml ...
curl -s -o /dev/null -w "%{http_code}\n" https://smartcashier.online/this-does-not-exist   # 404
curl -s  https://smartcashier.online/si/ | grep -c 'lang="si"'      # 1
```

Then check these tools:

- https://validator.schema.org and https://search.google.com/test/rich-results for `/` and `/pricing/`.
- https://www.opengraph.xyz for the link preview, or paste the link in WhatsApp.
- PageSpeed Insights (https://pagespeed.web.dev) for the real Lighthouse scores.

## 4. Get indexed

1. **Google Search Console**: add a *Domain property* for `smartcashier.online` (DNS TXT record).
   Submit `https://smartcashier.online/sitemap.xml`. Request indexing for `/` and `/si/`.
2. **Bing Webmaster Tools**: import the site from Search Console. Bing results feed ChatGPT search.

## 5. Draft pages: what to fill in before they go live

These pages are built, but they are marked `noindex`, left out of the sitemap and not linked.
You can preview them at their addresses. To publish one, replace every `TODO (owner)` text in
`src/i18n/en.json` and `src/i18n/si.json`, then set the page's `status` to `"live"` in
`src/config/routes.ts`.

| Page | What it needs |
| --- | --- |
| `/mobile-shop-pos/` | Review the intro text (`pages.mobileShop.intro`). |
| `/phone-repair-shop-software/` | Review the intro text (`pages.repairShop.intro`). |
| `/about/` | Who builds Smart Cashier, the business registration and address. |
| `/privacy/` | The privacy policy. The app stores shop data in a cloud database. |
| `/terms/` | The terms of service, written or checked by a lawyer. |

Add `address` to the Organization structured data (`src/seo/head.ts`) only once there is a real address.

## 6. Text to check

New text was written from what the site and the app already say. Check these keys:

- `faq.items` (both languages): the 12 questions and answers. The schema uses this same text.
- `pricing.summary` (both languages): the price list below the calculator.
- `meta.title` and `meta.description` (both languages): the home page title and description.
- `pages.*` in `si.json`: the Sinhala text for the new pages.
- `DISAMBIGUATION` in `src/config/site.ts`: the line that separates this product from other
  "SmartCashier" products. It says Smart Cashier is a Windows desktop app with a cloud database
  and that there is no mobile phone app yet.

## 7. Not code (from the SEO report)

- Decide on the name: keep "Smart Cashier POS" and the disambiguation, or rename before marketing. Check trademark registration (NIPO) first.
- Create a Google Business Profile.
- Get listed on SoftwareSuggest, Capterra/GetApp, a Facebook page and a YouTube demo. Use the exact name
  "Smart Cashier POS" and link to smartcashier.online. Add each profile URL to `sameAs` in `src/seo/head.ts`.
- Use a business email on the domain (for example hello@smartcashier.online) and set `VITE_CONTACT_EMAIL`.
- Collect real customer reviews before adding any rating markup.
