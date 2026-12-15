import type { Lang } from "../i18n/langs";

/**
 * Every page of the site. The sitemap, the prerender step and the server's list of
 * real URLs all come from this list, so a page added here is built, served and listed.
 *
 * status:
 *   "live"  - indexed, in the sitemap and linked from the nav/footer.
 *   "draft" - built so you can preview it, but `noindex`, left out of the sitemap and not linked.
 *             Switch to "live" once the TODO text on the page is replaced with real text.
 */
export const ROUTES = [
  { id: "home", path: "/", status: "live" },
  { id: "features", path: "/features/", status: "live" },
  { id: "pricing", path: "/pricing/", status: "live" },
  { id: "download", path: "/download/", status: "live" },
  { id: "mobileShop", path: "/mobile-shop-pos/", status: "draft" },
  { id: "repairShop", path: "/phone-repair-shop-software/", status: "draft" },
  { id: "contact", path: "/contact/", status: "live" },
  { id: "about", path: "/about/", status: "draft" },
  { id: "privacy", path: "/privacy/", status: "draft" },
  { id: "terms", path: "/terms/", status: "draft" },
] as const satisfies readonly { id: string; path: string; status: "live" | "draft" }[];

export type Route = (typeof ROUTES)[number];
export type RouteId = Route["id"] | "notFound";

export const routeById = (id: RouteId) => ROUTES.find((r) => r.id === id);

export const isLive = (id: RouteId) => routeById(id)?.status === "live";

/** "/pricing/" in English is "/si/pricing/" in Sinhala. */
export function localePath(lang: Lang, path: string) {
  return lang === "si" ? `/si${path}` : path;
}

/** Link to a page in the current language. */
export function pageHref(lang: Lang, id: Route["id"], hash = "") {
  return localePath(lang, routeById(id)!.path) + hash;
}

/** Works out the language and page from an address path such as "/si/pricing/". */
export function matchPath(pathname: string): { lang: Lang; id: RouteId } {
  let p = pathname.replace(/\/index\.html$/, "/");
  if (!p.endsWith("/")) p += "/";
  let lang: Lang = "en";
  if (p === "/si/" || p.startsWith("/si/")) {
    lang = "si";
    p = p.slice(3);
  }
  const route = ROUTES.find((r) => r.path === p);
  return { lang, id: route ? route.id : "notFound" };
}
