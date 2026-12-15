import { PRICING } from "../config/pricing";
import { formatRs } from "../lib/pricing";
import { useI18n } from "../i18n";

/**
 * Plain price list under the calculator. The calculator only shows one estimate at a
 * time; this lists every price as text, from the same config, for people and crawlers.
 */
export function PriceList() {
  const { t } = useI18n();
  const C = PRICING;
  const fees = C.volumeTiers.map((v) => v.fee);
  const factor = (id: string) => (C.shopTypes.find((s) => s.id === id)?.factor ?? 1).toFixed(1);
  const rows: [string, string][] = [
    [t("pricing.summary.base"), t("pricing.summary.baseValue", { price: formatRs(C.base), counters: C.counters.included, users: C.users.included })],
    [t("pricing.summary.bills"), t("pricing.summary.billsValue", { min: formatRs(Math.min(...fees)), max: formatRs(Math.max(...fees)) })],
    [t("pricing.summary.extraCounter"), t("pricing.summary.perMonthValue", { price: formatRs(C.counters.perExtra) })],
    [t("pricing.summary.extraUser"), t("pricing.summary.perMonthValue", { price: formatRs(C.users.perExtra) })],
    [t("pricing.summary.shopSize"), t("pricing.summary.shopSizeValue", { small: factor("small"), medium: factor("medium"), large: factor("large") })],
    [t("pricing.summary.branches"), t("pricing.summary.branchesValue")],
    [
      t("pricing.summary.annual"),
      t("pricing.summary.annualValue", {
        charged: C.annual.monthsCharged,
        given: C.annual.monthsGiven,
        free: C.annual.monthsGiven - C.annual.monthsCharged,
      }),
    ],
  ];
  return (
    <div className="mt-5 rounded-3xl border border-line-2 p-[clamp(18px,3.5vw,36px)]">
      <h3 className="m-0 mb-4 font-display text-[22px] font-semibold tracking-[-0.01em]">{t("pricing.summary.title")}</h3>
      <dl className="m-0 grid gap-x-8 sm:grid-cols-[auto_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="border-t border-line pt-3 font-medium text-ink sm:pb-3">{label}</dt>
            <dd className="m-0 pb-3 text-muted sm:border-t sm:border-line sm:pt-3">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 mt-4 text-[14px] text-muted">{t("pricing.summary.note")}</p>
    </div>
  );
}
