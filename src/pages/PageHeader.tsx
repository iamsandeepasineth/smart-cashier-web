import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { pageHref } from "../config/routes";
import { section } from "../components/ui";

/** H1, intro line and a "Home / Page" trail for every page except the home page. */
export function PageHeader({ h1, intro, children }: { h1: string; intro: string; children?: ReactNode }) {
  const { t, lang } = useI18n();
  return (
    <header className={`${section} pt-12 sm:pt-16`}>
      <nav aria-label="Breadcrumb" className="mb-6 text-[14px] text-muted">
        <a href={pageHref(lang, "home")} className="text-muted underline-offset-4 hover:text-ink">{t("pages.breadcrumbHome")}</a>
        <span aria-hidden="true" className="px-2">/</span>
        <span aria-current="page">{h1}</span>
      </nav>
      <h1 className="m-0 max-w-[900px] font-display text-[clamp(36px,5.6vw,68px)] font-bold leading-[1.04] tracking-[-0.035em]">{h1}</h1>
      <p className="m-0 mt-5 max-w-[680px] text-[clamp(17px,2vw,20px)] text-muted">{intro}</p>
      {children}
    </header>
  );
}
