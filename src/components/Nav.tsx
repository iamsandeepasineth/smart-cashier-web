import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useI18n, type Lang, type TextKey } from "../i18n";
import { pageHref } from "../config/routes";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Wordmark } from "./ui";

/** Real pages where they exist, sections of the home page otherwise. */
export function navLinks(lang: Lang): { href: string; label: TextKey }[] {
  return [
    { href: pageHref(lang, "features"), label: "nav.features" },
    { href: pageHref(lang, "home", "#counters"), label: "nav.counters" },
    { href: pageHref(lang, "home", "#repairs"), label: "nav.repairs" },
    { href: pageHref(lang, "home", "#support"), label: "nav.care" },
    { href: pageHref(lang, "pricing"), label: "nav.pricing" },
    { href: pageHref(lang, "home", "#faq"), label: "nav.faq" },
  ];
}

export function Nav() {
  const { t, lang } = useI18n();
  const LINKS = navLinks(lang);
  const download = pageHref(lang, "download");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/85 backdrop-blur-md transition-colors ${
        scrolled ? "border-line" : "border-transparent"
      }`}
    >
      <nav aria-label={t("nav.main")} className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <a href={pageHref(lang, "home")} className="flex items-center py-1 no-underline">
          <Wordmark className="text-[25px]" />
        </a>

        <div className="hidden items-center gap-6 text-[15px] font-medium text-body lg:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-body no-underline underline-offset-4 hover:text-ink hover:underline">
              {t(l.label)}
            </a>
          ))}
          <LanguageSwitcher />
          <a href={download} className="inline-flex h-11 items-center rounded-full bg-brand px-5 font-semibold text-white no-underline transition-colors hover:bg-brand-2">
            {t("nav.download")}
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
        <LanguageSwitcher />
        <button
          type="button"
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-line-3 bg-white text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white px-4 pb-5 pt-2 lg:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 text-[17px] font-medium text-ink no-underline">
              {t(l.label)}
            </a>
          ))}
          <a href={download} onClick={() => setOpen(false)} className="mt-4 flex h-12 items-center justify-center rounded-full bg-brand font-semibold text-white no-underline">
            {t("nav.download")}
          </a>
        </div>
      )}
    </header>
  );
}
