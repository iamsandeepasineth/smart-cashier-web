// One place for the site's own address and the facts search engines and AI tools read about it.
// Every absolute URL (canonical, og:url, og:image, sitemap, robots.txt, llms.txt, JSON-LD) is built from SITE_URL.

const fromEnv = (import.meta.env?.VITE_SITE_URL ?? "").trim().replace(/\/+$/, "");

/** The only public origin. Never the Easypanel host. */
export const SITE_URL = fromEnv || "https://smartcashier.online";

export const SITE_NAME = "Cashier Suite";
/** The brand phrase to use everywhere, so people and AI tools don't mix it up with other "Cashier Suite" products. */
export const BRAND = "Cashier Suite POS";
/** The product was called Smart Cashier until December 2026: search engines and AI tools still know it by that name. */
export const FORMER_NAMES = ["Smart Cashier", "Smart Cashier POS"];

/** Paths under public/. */
export const OG_IMAGE = "/brand/cover-link-preview-1200x630.png";
export const OG_IMAGE_ALT = "Cashier Suite POS — point of sale for Windows";
export const LOGO = "/brand/cashier-suite-icon.png";

/**
 * Says exactly which product this is. Google and AI answers use it to tell this
 * Cashier Suite apart from other products with a similar name.
 */
export const DISAMBIGUATION =
  "Cashier Suite POS (smartcashier.online, formerly Smart Cashier) is a Windows desktop point-of-sale app for Sri Lankan retail and mobile phone shops. " +
  "Each shop's data is kept in its own cloud database, so every counter PC shares the same live data and keeps working offline. " +
  "It handles batch stock, IMEI tracking, repair tickets, wholesale prices and installments. " +
  "It runs on Windows 10 and 11; there is no mobile phone app yet.";

export const OPERATING_SYSTEMS = "Windows 10, Windows 11";

/** Absolute URL for a site path. */
export const absUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
