import { describe, expect, it } from "vitest";
import { ROUTES } from "../config/routes";
import { SITE_URL } from "../config/site";
import { LANGUAGES } from "../i18n";
import { faqItems } from "../lib/content";
import { FALLBACK_RELEASE } from "../lib/useLatestRelease";
import { headTags, llmsTxt, pageMeta, robotsTxt, sitemapXml } from "./head";

describe("page titles and descriptions", () => {
  for (const lang of LANGUAGES) {
    for (const r of ROUTES) {
      it(`${lang} ${r.path} fits in search results`, () => {
        const { title, description } = pageMeta(lang, r.id);
        expect(title.length, title).toBeLessThanOrEqual(60);
        expect(description.length, description).toBeLessThanOrEqual(155);
      });
    }
  }
});

describe("head tags", () => {
  it("has one canonical, hreflang for each language and an absolute og:image", () => {
    const head = headTags({ lang: "en", id: "home", release: FALLBACK_RELEASE });
    expect(head.match(/rel="canonical"/g)).toHaveLength(1);
    expect(head).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
    expect(head).toContain(`hreflang="si" href="${SITE_URL}/si/"`);
    expect(head).toContain(`hreflang="x-default" href="${SITE_URL}/"`);
    expect(head).toMatch(/property="og:image" content="https:\/\//);
    expect(head).not.toContain("noindex");
  });

  it("keeps draft pages and the 404 page out of the index", () => {
    expect(headTags({ lang: "en", id: "privacy", release: FALLBACK_RELEASE })).toContain("noindex");
    const notFound = headTags({ lang: "en", id: "notFound", release: FALLBACK_RELEASE });
    expect(notFound).toContain("noindex");
    expect(notFound).not.toContain("canonical");
  });

  it("puts valid JSON-LD with the FAQ in the home page", () => {
    const head = headTags({ lang: "en", id: "home", release: FALLBACK_RELEASE });
    const json = head.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1];
    const types = JSON.parse(json)["@graph"].map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite", "SoftwareApplication", "WebPage", "FAQPage"]));
  });
});

describe("FAQ", () => {
  it("fills every {placeholder}", () => {
    for (const lang of LANGUAGES) for (const f of faqItems(lang)) expect(f.a, f.id).not.toMatch(/\{\w+\}/);
  });
});

describe("robots.txt, sitemap.xml, llms.txt", () => {
  it("lets every crawler in and points to the sitemap", () => {
    expect(robotsTxt()).toBe(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  });

  it("lists only live pages, in every language", () => {
    const xml = sitemapXml("2026-01-01");
    const live = ROUTES.filter((r) => r.status === "live");
    expect(xml.match(/<loc>/g)).toHaveLength(live.length * LANGUAGES.length);
    expect(xml).not.toContain("/privacy/");
  });

  it("never names another host", () => {
    for (const text of [robotsTxt(), sitemapXml("2026-01-01"), llmsTxt(FALLBACK_RELEASE)]) expect(text).not.toContain("easypanel");
  });
});
