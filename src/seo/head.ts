// Everything search engines and AI tools read besides the page itself: <head> tags,
// structured data (JSON-LD), robots.txt, sitemap.xml and llms.txt.
// Used at build time by scripts/prerender.mjs (through src/entry-server.tsx).
import { ENV } from "../config/env";
import { PRICING } from "../config/pricing";
import { ROUTES, isLive, localePath, routeById, type RouteId } from "../config/routes";
import {
  BRAND, DISAMBIGUATION, FORMER_NAMES, LOGO, OG_IMAGE, OG_IMAGE_ALT, OPERATING_SYSTEMS, SITE_NAME, SITE_URL, absUrl,
} from "../config/site";
import { LANGUAGES, MESSAGES, type Lang, type Messages } from "../i18n";
import { TYPICAL_MONTHLY, faqItems, pageFaq } from "../lib/content";
import { formatRs } from "../lib/pricing";
import type { ReleaseInfo } from "../lib/useLatestRelease";

const OG_LOCALE: Record<Lang, string> = { en: "en_LK", si: "si_LK" };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Title and description for a page in a language. */
export function pageMeta(lang: Lang, id: RouteId): { title: string; description: string } {
  const m = MESSAGES[lang];
  if (id === "home") return m.meta;
  const p = m.pages[id];
  return { title: p.title, description: p.description };
}

const pageUrl = (lang: Lang, id: RouteId) => absUrl(localePath(lang, routeById(id)!.path));

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const SOFTWARE_ID = `${SITE_URL}/#software`;

function featureList(m: Messages) {
  return [...Object.values(m.features.items).map((f) => f.title), m.features.sync.title];
}

/** Organization, WebSite and SoftwareApplication: the same on every page, with stable @ids. */
function siteGraph(release: ReleaseInfo) {
  const en = MESSAGES.en;
  const phone = ENV.phone.replace(/[^\d+]/g, "");
  const sameAs = [ENV.releasesPageUrl].filter(Boolean);
  return [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: SITE_NAME,
      alternateName: [BRAND, ...FORMER_NAMES],
      url: `${SITE_URL}/`,
      logo: { "@type": "ImageObject", url: absUrl(LOGO), width: 512, height: 512 },
      disambiguatingDescription: DISAMBIGUATION,
      ...(phone || ENV.email
        ? {
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "sales",
              ...(phone ? { telephone: phone } : {}),
              ...(ENV.email ? { email: ENV.email } : {}),
              areaServed: "LK",
              availableLanguage: ["English", "Sinhala"],
            },
          }
        : {}),
      ...(sameAs.length ? { sameAs } : {}),
    },
    {
      "@type": "WebSite",
      "@id": SITE_ID,
      name: BRAND,
      alternateName: [SITE_NAME, ...FORMER_NAMES],
      url: `${SITE_URL}/`,
      inLanguage: ["en", "si"],
      publisher: { "@id": ORG_ID },
    },
    {
      "@type": "SoftwareApplication",
      "@id": SOFTWARE_ID,
      name: BRAND,
      alternateName: [SITE_NAME, ...FORMER_NAMES],
      url: `${SITE_URL}/`,
      description: en.meta.description,
      disambiguatingDescription: DISAMBIGUATION,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Point of Sale",
      operatingSystem: OPERATING_SYSTEMS,
      image: absUrl(OG_IMAGE),
      downloadUrl: release.url,
      ...(release.version ? { softwareVersion: release.version.replace(/^v/i, "") } : {}),
      ...(release.sizeMb ? { fileSize: `${release.sizeMb}MB` } : {}),
      featureList: featureList(en),
      publisher: { "@id": ORG_ID },
      offers: {
        "@type": "Offer",
        price: TYPICAL_MONTHLY,
        priceCurrency: "LKR",
        url: pageUrl("en", "pricing"),
        description:
          `Estimated ${formatRs(TYPICAL_MONTHLY)} a month for a medium-size shop with one counter. ` +
          `The price depends on shop size, counters, staff logins, bills per month and branches. ` +
          `Annual billing: ${PRICING.annual.monthsGiven - PRICING.annual.monthsCharged} months free. Free 7-day trial, no credit card.`,
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: TYPICAL_MONTHLY,
          priceCurrency: "LKR",
          unitCode: "MON",
        },
      },
    },
  ];
}

/** WebPage (+ breadcrumb, + FAQ) for one page. */
function pageGraph(lang: Lang, id: RouteId) {
  const m = MESSAGES[lang];
  const url = pageUrl(lang, id);
  const { title, description } = pageMeta(lang, id);
  const nodes: Record<string, unknown>[] = [];
  const page: Record<string, unknown> = {
    "@type": id === "contact" ? "ContactPage" : id === "about" ? "AboutPage" : "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { "@id": SITE_ID },
    about: { "@id": SOFTWARE_ID },
    primaryImageOfPage: absUrl(OG_IMAGE),
  };
  if (id !== "home") {
    page.breadcrumb = { "@id": `${url}#breadcrumb` };
    nodes.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: m.pages.breadcrumbHome, item: pageUrl(lang, "home") },
        { "@type": "ListItem", position: 2, name: m.pages[id as Exclude<RouteId, "home">].h1, item: url },
      ],
    });
  }
  nodes.unshift(page);

  const faq = pageFaq(lang, id);
  if (faq?.length) {
    nodes.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: lang,
      isPartOf: { "@id": `${url}#webpage` },
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  return nodes;
}

/** JSON inside <script> must not be able to close the tag. */
const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export interface HeadOptions {
  lang: Lang;
  id: RouteId;
  release: ReleaseInfo;
}

/** All <head> tags for one built page. */
export function headTags({ lang, id, release }: HeadOptions): string {
  const { title, description } = pageMeta(lang, id);
  const real = id !== "notFound";
  const indexable = real && isLive(id);
  const url = real ? pageUrl(lang, id) : null;
  const image = absUrl(OG_IMAGE);
  const tags: string[] = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
  ];
  if (!indexable) tags.push(`<meta name="robots" content="noindex, follow" />`);
  if (url) {
    tags.push(`<link rel="canonical" href="${url}" />`);
    for (const l of LANGUAGES) tags.push(`<link rel="alternate" hreflang="${l}" href="${pageUrl(l, id)}" />`);
    tags.push(`<link rel="alternate" hreflang="x-default" href="${pageUrl("en", id)}" />`);
  }
  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    ...(url ? [`<meta property="og:url" content="${url}" />`] : []),
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    ...LANGUAGES.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
  );
  if (real) {
    const graph = { "@context": "https://schema.org", "@graph": [...siteGraph(release), ...pageGraph(lang, id)] };
    tags.push(`<script type="application/ld+json">${jsonForScript(graph)}</script>`);
  }
  return tags.join("\n    ");
}

/** Pages that are indexed: live routes, in every language. */
function livePages() {
  return ROUTES.filter((r) => r.status === "live");
}

export function robotsTxt() {
  // Every crawler, AI crawlers included (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, OAI-SearchBot), may read the whole site.
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

export function sitemapXml(lastmod: string) {
  const urls = livePages().flatMap((r) =>
    LANGUAGES.map((lang) => {
      const alts = [
        ...LANGUAGES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${pageUrl(l, r.id)}"/>`),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl("en", r.id)}"/>`,
      ].join("\n");
      return `  <url>\n    <loc>${pageUrl(lang, r.id)}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alts}\n  </url>`;
    }),
  );
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urls.join("\n")}\n</urlset>\n`
  );
}

/** A plain Markdown summary for AI tools (https://llmstxt.org). Facts only, from the site's own text. */
export function llmsTxt(release: ReleaseInfo) {
  const m = MESSAGES.en;
  const C = PRICING;
  const fees = C.volumeTiers.map((v) => v.fee);
  const contact = [
    ENV.whatsappNumber ? `- WhatsApp: +${ENV.whatsappNumber} (https://wa.me/${ENV.whatsappNumber})` : "",
    ENV.phone ? `- Phone: ${ENV.phone}` : "",
    ENV.email ? `- Email: ${ENV.email}` : "",
  ].filter(Boolean);
  const pages = livePages()
    .filter((r) => r.id !== "home")
    .map((r) => `- [${pageMeta("en", r.id).title}](${pageUrl("en", r.id)})`);
  const lines = [
    `# ${BRAND}`,
    "",
    `> ${DISAMBIGUATION}`,
    "",
    `Website: ${SITE_URL}/ (English) and ${SITE_URL}/si/ (Sinhala).`,
    "",
    "## Who it is for",
    "",
    "Shops in Sri Lanka, especially mobile phone, accessory and phone repair shops.",
    "",
    "## Features",
    "",
    ...Object.values(m.features.items).map((f) => `- **${f.title}:** ${f.text}`),
    `- **${m.features.sync.title}:** ${m.features.sync.text}`,
    "",
    "## Platform",
    "",
    "- Windows desktop app for Windows 10 and Windows 11.",
    "- Each shop's data is kept in its own cloud database; it keeps working offline and syncs when the internet is back.",
    "- There is no mobile phone (Android or iPhone) app yet.",
    "",
    "## Pricing (Sri Lankan rupees, per month)",
    "",
    `- Base subscription: ${formatRs(C.base)} a month, with ${C.counters.included} counter and ${C.users.included} staff logins included.`,
    `- Bills per month: ${formatRs(Math.min(...fees))} to ${formatRs(Math.max(...fees))} a month, by number of bills.`,
    `- Each extra counter (PC): ${formatRs(C.counters.perExtra)} a month. Each extra staff login: ${formatRs(C.users.perExtra)} a month.`,
    `- Shop size multiplies the price: ${C.shopTypes.map((s) => `${s.label} ×${s.factor}`).join(", ")}. Branches multiply it again.`,
    `- Annual billing: pay for ${C.annual.monthsCharged} months, get ${C.annual.monthsGiven}.`,
    `- A medium-size shop with one counter pays about ${formatRs(TYPICAL_MONTHLY)} a month.`,
    "- These are estimates. Contact Cashier Suite on WhatsApp for an exact quote.",
    "",
    "## Free trial and download",
    "",
    "- Free 7-day trial with every feature. No credit card needed.",
    `- Download (Windows installer): ${release.url}${release.version ? ` (version ${release.version}${release.sizeMb ? `, ${release.sizeMb} MB` : ""})` : ""}`,
    "",
    "## Contact",
    "",
    ...contact,
    "",
    "## FAQ",
    "",
    ...faqItems("en").flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Pages",
    "",
    ...pages,
    "",
  ];
  return lines.join("\n");
}
