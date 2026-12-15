import { PRICING, PRICING_DEFAULTS } from "../config/pricing";
import { MESSAGES, format, type Lang } from "../i18n";
import { calculatePrice, formatRs } from "./pricing";
import type { RouteId } from "../config/routes";

/** What the calculator shows before anyone touches it: a medium shop with one counter. */
export const TYPICAL_MONTHLY = calculatePrice({ ...PRICING_DEFAULTS, addons: [] }, PRICING).monthly;

/** Numbers the FAQ answers quote. They come from src/config/pricing.ts, so they change with it. */
const faqVars = () => ({
  typical: formatRs(TYPICAL_MONTHLY),
  counter: formatRs(PRICING.counters.perExtra),
});

export type FaqId = (typeof MESSAGES)["en"]["faq"]["items"][number]["id"];

/**
 * FAQ questions and answers with their numbers filled in. The visible FAQ and the
 * FAQPage structured data both use this, so they always say the same thing.
 */
export function faqItems(lang: Lang, ids?: readonly string[]) {
  const vars = faqVars();
  const items = MESSAGES[lang].faq.items.map((i) => ({ id: i.id, q: i.q, a: format(i.a, vars) }));
  return ids ? ids.map((id) => items.find((i) => i.id === id)!).filter(Boolean) : items;
}

/**
 * The FAQ questions each page shows ("all" = every question). The page and its
 * FAQPage structured data both read this, so they always match.
 */
export const PAGE_FAQ: Partial<Record<RouteId, readonly FaqId[] | "all">> = {
  home: "all",
  pricing: ["cost", "trial", "counters"],
  download: ["trial", "computer", "offline", "mobileApp"],
  mobileShop: ["imei", "repairs", "wholesale", "counters"],
  repairShop: ["repairs", "imei", "counters"],
};

/** The questions for a page, or null if it has no FAQ. */
export function pageFaq(lang: Lang, page: RouteId) {
  const ids = PAGE_FAQ[page];
  if (!ids) return null;
  return faqItems(lang, ids === "all" ? undefined : ids);
}
