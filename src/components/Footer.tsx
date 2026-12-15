import { Mail, Phone } from "lucide-react";
import { ENV } from "../config/env";
import { hasWhatsApp, whatsappLink } from "../lib/whatsapp";
import { useI18n, type TextKey } from "../i18n";
import { isLive, pageHref, type Route } from "../config/routes";
import { navLinks } from "./Nav";
import { WhatsAppIcon, Wordmark } from "./ui";

/** Footer-only pages. Draft pages (see src/config/routes.ts) are left out until they go live. */
const PAGES: { id: Route["id"]; label: TextKey }[] = [
  { id: "download", label: "nav.download" },
  { id: "contact", label: "footer.contact" },
  { id: "about", label: "footer.about" },
  { id: "privacy", label: "footer.privacy" },
  { id: "terms", label: "footer.terms" },
];

export function Footer() {
  const { t, lang } = useI18n();
  const LINKS = [
    ...navLinks(lang),
    ...PAGES.filter((p) => isLive(p.id)).map((p) => ({ href: pageHref(lang, p.id), label: p.label })),
  ];
  const tel = ENV.phone.replace(/[^\d+]/g, "");
  // Phones/tablets: full-width tappable pills. Desktop: plain inline links.
  const contact =
    "inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-full border border-line-3 bg-white px-4 text-ink no-underline transition-colors hover:border-ink " +
    "lg:min-h-0 lg:justify-start lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:text-muted lg:hover:text-ink";
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-soft/60 lg:bg-transparent">
      <div className="mx-auto grid max-w-[1240px] gap-8 px-5 pb-28 pt-10 text-[14px] text-muted sm:px-8 sm:pb-28 md:grid-cols-2 md:gap-x-10 lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-x-8 lg:gap-y-4 lg:py-7">
        {/* Brand */}
        <div className="flex flex-col items-center gap-2 text-center md:items-start md:text-left lg:flex-row lg:items-center lg:gap-2.5">
          <a href={pageHref(lang, "home")} className="no-underline">
            <Wordmark className="text-[24px] lg:text-[19px]" />
          </a>
          <span className="lg:hidden">{t("footer.tagline")}</span>
          <span className="hidden lg:inline">{t("footer.copyright", { year })}</span>
        </div>

        {/* Page links */}
        <nav aria-label={t("footer.nav")} className="md:justify-self-end lg:order-last lg:basis-full">
          <ul className="m-0 flex list-none flex-wrap justify-center gap-x-5 gap-y-2 p-0 md:justify-end lg:justify-start lg:gap-y-0">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-11 items-center font-medium text-body no-underline hover:text-ink">
                  {t(l.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div className="grid gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] md:col-span-2 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:gap-y-3">
          {hasWhatsApp && (
            <a href={whatsappLink(t("whatsapp.demoMessage"))} target="_blank" rel="noopener" className={contact}>
              <span className="text-whatsapp lg:text-inherit"><WhatsAppIcon size={16} /></span> {t("footer.whatsapp")}
            </a>
          )}
          {ENV.phone && (
            <a href={`tel:${tel}`} className={contact}>
              <Phone size={15} className="shrink-0" /> <span className="truncate">{ENV.phone}</span>
            </a>
          )}
          {ENV.email && (
            <a href={`mailto:${ENV.email}`} className={contact}>
              <Mail size={15} className="shrink-0" /> <span className="truncate">{ENV.email}</span>
            </a>
          )}
        </div>

        {/* Copyright (phones and tablets) */}
        <p className="m-0 border-t border-line pt-6 text-center text-[13px] md:col-span-2 lg:hidden">
          {t("footer.copyright", { year })}
        </p>
      </div>
    </footer>
  );
}
