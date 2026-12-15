import { Mail, Phone } from "lucide-react";
import { Features } from "../components/Features";
import { MultiCounter } from "../components/MultiCounter";
import { Repairs } from "../components/Repairs";
import { Pricing } from "../components/Pricing";
import { Faq } from "../components/Faq";
import { DownloadCta } from "../components/DownloadCta";
import { DownloadIcon, WhatsAppIcon, btnDark, btnLight, section } from "../components/ui";
import { ENV } from "../config/env";
import { pageHref } from "../config/routes";
import { hasWhatsApp, whatsappLink } from "../lib/whatsapp";
import type { ReleaseInfo } from "../lib/useLatestRelease";
import { useI18n } from "../i18n";
import { PageHeader } from "./PageHeader";

type P = { release: ReleaseInfo };

export function FeaturesPage({ release }: P) {
  const { m } = useI18n();
  const P = m.pages.features;
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro} />
      <Features />
      <MultiCounter />
      <DownloadCta release={release} />
    </>
  );
}

export function PricingPage({ release }: P) {
  const { m } = useI18n();
  const P = m.pages.pricing;
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro} />
      <Pricing />
      <Faq title={P.faqTitle} id="pricing-faq" />
      <DownloadCta release={release} />
    </>
  );
}

export function DownloadPage({ release }: P) {
  const { m, t } = useI18n();
  const P = m.pages.download;
  const rows: [string, string][] = [
    ...(release.version ? [[P.version, release.version] as [string, string]] : []),
    ...(release.sizeMb ? [[P.size, `${release.sizeMb} MB`] as [string, string]] : []),
    [P.requirements, P.requirementsValue],
    [P.internet, P.internetValue],
  ];
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro}>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={release.url} rel="noopener" className={btnDark}>
            <DownloadIcon /> {t("download.cta")}
          </a>
          {ENV.releasesPageUrl && (
            <a href={ENV.releasesPageUrl} target="_blank" rel="noopener" className={btnLight}>
              {t("download.allReleases")}
            </a>
          )}
        </div>
      </PageHeader>

      <section className={`${section} pt-16`}>
        <div className="grid gap-5 md:grid-cols-2">
          <dl className="m-0 rounded-3xl bg-soft p-7">
            {rows.map(([k, v]) => (
              <div key={k} className="border-b border-line-2 py-3 last:border-b-0">
                <dt className="text-[14px] text-muted">{k}</dt>
                <dd className="m-0 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="rounded-3xl border border-line-2 p-7">
            <h2 className="m-0 mb-4 font-display text-[26px] font-bold tracking-[-0.02em]">{P.stepsTitle}</h2>
            <ol className="m-0 flex flex-col gap-3 pl-5">
              {P.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            {hasWhatsApp && (
              <a href={whatsappLink(t("whatsapp.demoMessage"))} target="_blank" rel="noopener" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-ink">
                <span className="text-whatsapp"><WhatsAppIcon /></span> {P.help}
              </a>
            )}
          </div>
        </div>
      </section>

      <Faq />
    </>
  );
}

export function MobileShopPage({ release }: P) {
  const { m } = useI18n();
  const P = m.pages.mobileShop;
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro} />
      <Features />
      <Repairs />
      <Faq />
      <DownloadCta release={release} />
    </>
  );
}

export function RepairShopPage({ release }: P) {
  const { m } = useI18n();
  const P = m.pages.repairShop;
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro} />
      <Repairs />
      <Faq />
      <DownloadCta release={release} />
    </>
  );
}

export function ContactPage() {
  const { m, t } = useI18n();
  const P = m.pages.contact;
  const tel = ENV.phone.replace(/[^\d+]/g, "");
  const card = "flex min-h-16 items-center gap-3 rounded-2xl border border-line-2 bg-white px-5 py-4 font-semibold text-ink no-underline hover:border-ink";
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro} />
      <section className={`${section} pt-12`}>
        <div className="grid max-w-[760px] gap-3 sm:grid-cols-2">
          {hasWhatsApp && (
            <a href={whatsappLink(t("whatsapp.demoMessage"))} target="_blank" rel="noopener" className={card}>
              <span className="text-whatsapp"><WhatsAppIcon size={22} /></span> {t("footer.whatsapp")}
            </a>
          )}
          {ENV.phone && (
            <a href={`tel:${tel}`} className={card}>
              <Phone size={20} /> {ENV.phone}
            </a>
          )}
          {ENV.email && (
            <a href={`mailto:${ENV.email}`} className={card}>
              <Mail size={20} /> <span className="truncate">{ENV.email}</span>
            </a>
          )}
        </div>
      </section>
    </>
  );
}

/** About, privacy and terms: a heading and a paragraph per section. */
export function TextPage({ page }: { page: "about" | "privacy" | "terms" }) {
  const { m } = useI18n();
  const P = m.pages[page];
  return (
    <>
      <PageHeader h1={P.h1} intro={P.intro} />
      <section className={`${section} pt-12`}>
        <div className="flex max-w-[760px] flex-col gap-8">
          {P.sections.map((s) => (
            <div key={s.heading}>
              <h2 className="m-0 mb-2 font-display text-[24px] font-bold tracking-[-0.02em]">{s.heading}</h2>
              <p className="m-0 text-body">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { m, lang } = useI18n();
  const P = m.pages.notFound;
  return (
    <section className={`${section} py-24 text-center sm:py-32`}>
      <h1 className="m-0 font-display text-[clamp(36px,5.6vw,68px)] font-bold tracking-[-0.035em]">{P.h1}</h1>
      <p className="m-0 mt-4 text-muted">{P.text}</p>
      <a href={pageHref(lang, "home")} className={`${btnDark} mt-8`}>{P.home}</a>
    </section>
  );
}
