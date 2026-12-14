import { useState } from "react";
import { useI18n } from "../i18n";
import { Eyebrow, H2, Reveal, section } from "./ui";

// Same flow as the real app (apps/desktop/src/utils/repairStatus.ts). Names are in src/i18n/*.json.

export function Repairs() {
  const { t, m } = useI18n();
  const STAGES = m.repairs.stages;
  const [stage, setStage] = useState(3);
  const progress = ((stage + 1) / STAGES.length) * 100;

  return (
    <section id="repairs" className={`${section} pt-24 sm:pt-32`}>
      <div className="flex flex-wrap-reverse items-center gap-14">
        <Reveal className="min-w-0 flex-[999_1_520px]">
          <div className="flex flex-col gap-4 rounded-[28px] bg-soft p-[clamp(18px,4vw,44px)]">
            <div role="group" aria-label={t("repairs.statusGroup")} className="flex flex-wrap gap-2">
              {STAGES.map((label, i) => {
                const cur = i === stage;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={cur}
                    onClick={() => setStage(i)}
                    className={`h-11 cursor-pointer rounded-full border px-4 font-sans text-[14px] font-semibold transition-colors ${
                      cur ? "border-ink bg-ink text-white" : "border-line-2 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-4 rounded-[18px] bg-white p-6 shadow-[0_1px_2px_rgba(17,17,17,.05)]">
              <div className="flex flex-wrap justify-between gap-3 text-[13px] text-muted">
                <span className="font-mono">{t("repairs.job")}</span>
                <span>{t("repairs.desk")}</span>
              </div>
              <div className="font-display text-[clamp(22px,3vw,26px)] font-bold tracking-[-0.02em]">{t("repairs.device")}</div>
              <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-ink transition-[width] duration-300" style={{ width: `${progress}%` }} />
              </div>
              <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
                <dt className="text-muted">{t("repairs.customer")}</dt>
                <dd className="m-0">{t("repairs.customerValue")}</dd>
                <dt className="text-muted">{t("repairs.status")}</dt>
                <dd className="m-0 font-semibold" aria-live="polite">{STAGES[stage]}</dd>
                <dt className="text-muted">{t("repairs.estimate")}</dt>
                <dd className="m-0 tabular-nums">{t("repairs.estimateValue")}</dd>
                <dt className="text-muted">{t("repairs.parts")}</dt>
                <dd className="m-0">{t("repairs.partsValue")}</dd>
              </dl>
            </div>
          </div>
        </Reveal>

        <Reveal className="min-w-0 flex-[1_1_380px]" delay={100}>
          <Eyebrow>{t("repairs.eyebrow")}</Eyebrow>
          <H2>{t("repairs.title")}</H2>
          <p className="m-0 mt-5 max-w-[460px] text-muted">
            {t("repairs.text")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
