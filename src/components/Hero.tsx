import { AppMockup } from "./AppMockup/AppMockup";
import { formatLkr, useDemoSale } from "./AppMockup/demoSale";
import { DownloadIcon, WhatsAppIcon, btnDark, btnLight, section } from "./ui";
import { useCountUp, useScrollTilt } from "../lib/motion";
import { useMounted } from "../lib/ssr";
import type { ReleaseInfo } from "../lib/useLatestRelease";
import { hasWhatsApp, whatsappLink } from "../lib/whatsapp";
import { useI18n } from "../i18n";

export function Hero({ release }: { release: ReleaseInfo }) {
  const { t } = useI18n();
  const sale = useDemoSale();
  const tiltRef = useScrollTilt<HTMLDivElement>();
  const today = useCountUp(sale.today);
  const mounted = useMounted();

  return (
    <section id="top" className={`${section} relative pt-16 text-center sm:pt-[88px]`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-20 -z-10 mx-auto h-[520px] max-w-[1100px] bg-[radial-gradient(ellipse_at_top,rgba(34,160,107,.16),transparent_65%)]" />
      <h1 className="mx-auto m-0 max-w-[980px] font-display text-[clamp(42px,7vw,88px)] font-bold leading-[1.02] tracking-[-0.035em]">
        {t("hero.titleStart")}<span className="text-brand">{t("hero.titleHighlight")}</span>{t("hero.titleEnd")}
      </h1>
      <p className="mx-auto mb-0 mt-6 max-w-[640px] text-[clamp(17px,2vw,20px)] text-muted">
        {t("hero.subtitle")}
      </p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <a href={release.url} className={btnDark} rel="noopener">
          <DownloadIcon /> {t("hero.download")}
        </a>
        {hasWhatsApp && (
          <a href={whatsappLink(t("whatsapp.demoMessage"))} target="_blank" rel="noopener" className={btnLight}>
            <span className="text-whatsapp"><WhatsAppIcon /></span> {t("hero.demo")}
          </a>
        )}
      </div>
      <p className="m-0 mt-4 text-[13px] text-muted">
        {[t("hero.trial"), t("hero.windows"), release.version, release.sizeMb ? `${release.sizeMb} MB` : null].filter(Boolean).join(" · ")}
      </p>

      {/* Real app, interactive. Sample data: kept out of search snippets. */}
      <div data-nosnippet="" className="mt-14 rounded-[28px] bg-soft p-3 text-left sm:mt-[72px] sm:p-[clamp(16px,3.5vw,48px)]">
        <div ref={tiltRef} className="tilt">
          <AppMockup sale={sale} />
        </div>

        <div className="mt-4 grid gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-4">
          <div className="flex flex-col gap-1.5 rounded-[18px] bg-white p-5">
            <span className="text-[13px] text-muted">{t("hero.todayLabel")}</span>
            <span className="font-display text-[28px] font-bold tracking-[-0.02em] tabular-nums">{formatLkr(Math.round(today))}</span>
            <span className="text-[13px] text-muted">{t("hero.todaySales", { count: sale.todaySales })}</span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-[18px] bg-white p-5">
            <span className="text-[13px] text-muted">{t("hero.lowLabel")}</span>
            {/* Sample products appear only in the browser, so crawlers don't read them as page text.
                Until then, empty rows hold the space. */}
            {mounted
              ? sale.lowStock.slice(0, 3).map((s) => (
                  <div key={s.name} className="flex justify-between gap-3 text-[14px]">
                    <span className="truncate">{s.name}</span>
                    <span className={`shrink-0 font-semibold ${s.stock <= 0 ? "text-app-bad" : "text-[#B4470E]"}`}>
                      {s.stock <= 0 ? t("hero.out") : t("hero.left", { count: s.stock })}
                    </span>
                  </div>
                ))
              : [0, 1, 2].map((i) => <div key={i} aria-hidden="true" className="h-[21.7px]" />)}
          </div>
          <div className="flex flex-col gap-1.5 rounded-[18px] bg-[linear-gradient(135deg,#16855a,#0b5a3a)] p-5 text-white">
            <span className="text-[13px] text-on-dark">{t("hero.repairsLabel")}</span>
            <span className="font-display text-[28px] font-bold">{t("hero.repairsValue")}</span>
            <span className="text-[13px] text-on-dark">{t("hero.repairsNote")}</span>
          </div>
        </div>
        <p className="m-0 mt-4 text-center text-[13px] text-muted">
          {t("hero.caption")}
        </p>
      </div>
    </section>
  );
}
