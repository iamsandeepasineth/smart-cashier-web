import { useId, useRef, useState } from "react";
import { Info } from "lucide-react";
import { PRICING, PRICING_DEFAULTS } from "../config/pricing";
import { calculatePrice, formatRs, type PriceInput, type PriceResult } from "../lib/pricing";
import { useCountUp } from "../lib/motion";
import { hasWhatsApp, whatsappLink } from "../lib/whatsapp";
import { useI18n } from "../i18n";
import { ArrowIcon, Eyebrow, H2, Reveal, WhatsAppIcon, section } from "./ui";
import { PriceList } from "./PriceList";
import { useIsoLayoutEffect } from "../lib/ssr";

type Row = { label: string; amount: string; strong?: boolean; good?: boolean };
type I18n = ReturnType<typeof useI18n>;

/** Text for an id from the language file, or the English label in the pricing config if it has none. */
function pick(map: Record<string, string>, id: string, fallback: string) {
  return map[id] ?? fallback;
}

function names({ m }: I18n, r: PriceResult) {
  const P = m.pricing;
  return {
    shop: pick(P.shopSizes, r.shop.id, r.shop.label),
    tier: pick(P.tiers, r.tier.id, r.tier.label),
    addons: r.addons.map((a) => ({ ...a, label: (P.addonItems as Record<string, { label: string }>)[a.id]?.label ?? a.label })),
    plan: pick(P.plans, r.plan, r.plan),
  };
}

function breakdown(i: I18n, r: PriceResult): Row[] {
  const { t } = i;
  const C = PRICING;
  const n = names(i, r);
  const rows: Row[] = [{ label: t("pricing.rows.base"), amount: formatRs(r.base) }];
  if (r.extraCounters) rows.push({ label: t("pricing.rows.extraCounters", { count: r.extraCounters, price: formatRs(C.counters.perExtra) }), amount: formatRs(r.counterFee) });
  if (r.extraUsers) rows.push({ label: t("pricing.rows.extraUsers", { count: r.extraUsers, price: formatRs(C.users.perExtra) }), amount: formatRs(r.userFee) });
  if (r.tier.fee) rows.push({ label: t("pricing.rows.billVolume", { tier: n.tier }), amount: formatRs(r.tier.fee) });
  n.addons.forEach((a) => rows.push({ label: a.label, amount: formatRs(a.price) }));
  rows.push({ label: t("pricing.rows.subtotal"), amount: formatRs(r.subtotal), strong: true });
  if (r.factorAdjustment)
    rows.push({ label: t("pricing.rows.shopSize", { size: n.shop, factor: r.shop.factor.toFixed(1) }), amount: (r.factorAdjustment > 0 ? "+" : "") + formatRs(r.factorAdjustment) });
  if (r.branches > 1) {
    rows.push({ label: t("pricing.rows.perBranch"), amount: formatRs(r.perBranch), strong: true });
    rows.push({ label: t("pricing.rows.timesBranches", { count: r.branches }), amount: formatRs(r.monthly) });
  }
  rows.push({ label: t("pricing.rows.monthly"), amount: formatRs(r.monthly), strong: true });
  if (r.billing === "annual") {
    rows.push({ label: t("pricing.rows.fullYear"), amount: formatRs(r.fullYear) });
    rows.push({ label: t("pricing.rows.saving"), amount: formatRs(-r.annualSaving), good: true });
    rows.push({ label: t("pricing.rows.annualTotal"), amount: formatRs(r.annualTotal), strong: true });
  }
  return rows;
}

/** The WhatsApp message, in the visitor's language. */
function quoteMessage(i: I18n, r: PriceResult) {
  const { t, m, plural } = i;
  const Q = m.pricing.quote;
  const n = names(i, r);
  const parts = [
    t("pricing.quote.shop", { size: n.shop }),
    plural(Q.pcs, r.counters),
    t("pricing.quote.staff", { count: r.users }),
    plural(Q.branches, r.branches),
    n.tier,
    ...n.addons.map((a) => a.label),
    r.billing === "annual" ? t("pricing.annual") : t("pricing.monthly"),
  ];
  const estimate =
    r.billing === "annual"
      ? t("pricing.quote.perYear", { price: formatRs(r.annualTotal) })
      : t("pricing.quote.perMonth", { price: formatRs(r.monthly) });
  return t("pricing.quote.message", { details: parts.join(" · "), estimate });
}

export function Pricing() {
  const i18n = useI18n();
  const { t, m } = i18n;
  const [q, setQ] = useState<PriceInput>({ ...PRICING_DEFAULTS, addons: [...PRICING_DEFAULTS.addons] });
  const set = (patch: Partial<PriceInput>) => setQ((prev) => ({ ...prev, ...patch }));
  const r = calculatePrice(q, PRICING);
  const shown = useCountUp(r.total);
  const C = PRICING;
  const n = names(i18n, r);

  const toggleAddon = (id: string) =>
    set({ addons: q.addons.includes(id) ? q.addons.filter((x) => x !== id) : [...q.addons, id] });

  return (
    <section id="pricing" aria-labelledby="pricing-title" className={`${section} pt-24 sm:pt-32`}>
      <Reveal className="text-center">
        <Eyebrow center>{t("pricing.eyebrow")}</Eyebrow>
        <H2 id="pricing-title" className="mx-auto max-w-[760px]">{t("pricing.title")}</H2>
        <p className="mx-auto mb-12 mt-3 max-w-[560px] text-muted">{t("pricing.intro")}</p>
      </Reveal>

      <div className="flex flex-wrap items-stretch gap-5">
        {/* Inputs */}
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-9 rounded-3xl border border-line-2 p-[clamp(18px,3.5vw,36px)]">
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-3.5 p-0 text-[17px] font-semibold">{t("pricing.shopSize")}</legend>
            <div className="flex flex-wrap gap-2">
              {C.shopTypes.map((s) => {
                const on = s.id === r.shop.id;
                return (
                  <label
                    key={s.id}
                    className={`relative inline-flex min-h-11 cursor-pointer items-center rounded-full border px-[18px] text-[15px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#3b6fe0] ${
                      on ? "border-ink bg-ink text-white" : "border-line-3 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    <input className="sr-only" type="radio" name="shop-type" value={s.id} checked={on} onChange={() => set({ shopType: s.id })} />
                    {pick(m.pricing.shopSizes, s.id, s.label)}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-4">
            <Stepper
              label={t("pricing.counters.label")}
              hint={t("pricing.stepperHint", { included: C.counters.included, price: formatRs(C.counters.perExtra) })}
              value={r.counters}
              min={C.counters.min}
              max={C.counters.max}
              onChange={(v) => set({ counters: v })}
              noun={t("pricing.counters.noun")}
            />
            <Stepper
              label={t("pricing.users.label")}
              hint={t("pricing.stepperHint", { included: C.users.included, price: formatRs(C.users.perExtra) })}
              value={r.users}
              min={C.users.min}
              max={C.users.max}
              onChange={(v) => set({ users: v })}
              noun={t("pricing.users.noun")}
            />
            <Stepper
              label={t("pricing.branches.label")}
              hint={t("pricing.branches.hint")}
              value={r.branches}
              min={C.branches.min}
              max={C.branches.max}
              onChange={(v) => set({ branches: v })}
              noun={t("pricing.branches.noun")}
            />
          </div>

          <div className="flex flex-col gap-2.5">
            <label htmlFor="bill-volume" className="text-[17px] font-semibold">{t("pricing.bills")}</label>
            <select
              id="bill-volume"
              value={r.tier.id}
              onChange={(e) => set({ volumeTier: e.target.value })}
              className="h-[52px] cursor-pointer rounded-[14px] border border-line-3 bg-white px-4 font-sans text-[16px] text-ink"
            >
              {C.volumeTiers.map((v) => (
                <option key={v.id} value={v.id}>
                  {pick(m.pricing.tiers, v.id, v.label)} — {v.fee ? t("pricing.tierFee", { price: formatRs(v.fee) }) : t("pricing.included")}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-3.5 p-0 text-[17px] font-semibold">{t("pricing.addons")}</legend>
            <div className="grid gap-2.5">
              {C.addons.map((a) => {
                const on = q.addons.includes(a.id);
                const text = (m.pricing.addonItems as Record<string, { label: string; description: string }>)[a.id] ?? a;
                return (
                  <label
                    key={a.id}
                    className={`flex min-h-16 cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#3b6fe0] ${
                      on ? "border-ink bg-soft" : "border-line-2 bg-white hover:border-ink"
                    }`}
                  >
                    <input type="checkbox" checked={on} onChange={() => toggleAddon(a.id)} className="m-0 h-5 w-5 flex-none accent-ink" />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex flex-wrap items-center gap-2 font-medium">
                        {text.label}
                        {a.comingSoon && (
                          <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.04em] text-ink">{t("pricing.comingSoon")}</span>
                        )}
                      </span>
                      <span className="text-[14px] text-muted">{text.description}</span>
                    </span>
                    <span className="shrink-0 text-[15px] font-semibold tabular-nums">+{formatRs(a.price)}{t("pricing.perMonthShort")}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Summary */}
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5 rounded-3xl bg-ink p-[clamp(20px,3.5vw,32px)] text-white">
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="sr-only">{t("pricing.billingPeriod")}</legend>
            <div className="grid grid-cols-2 gap-1 rounded-full bg-ink-2 p-1">
              {(["monthly", "annual"] as const).map((b) => {
                const on = r.billing === b;
                return (
                  <label
                    key={b}
                    className={`relative flex min-h-11 cursor-pointer flex-wrap items-center justify-center gap-x-1.5 rounded-full px-2 text-[15px] whitespace-nowrap font-semibold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#3b6fe0] ${
                      on ? "bg-white text-ink" : "text-white"
                    }`}
                  >
                    <input className="sr-only" type="radio" name="billing" value={b} checked={on} onChange={() => set({ billing: b })} />
                    {b === "monthly" ? t("pricing.monthly") : t("pricing.annual")}
                    {b === "annual" && <span className="whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-ink">{t("pricing.twoMonthsFree")}</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <span className="self-start rounded-full bg-accent px-3 py-1 text-[13px] font-bold uppercase tracking-[0.04em] text-ink">{t("pricing.plan", { plan: n.plan })}</span>
            <div aria-live="polite" className="mt-2 flex flex-col gap-0.5">
              <span className="font-display text-[clamp(42px,5vw,60px)] font-bold leading-none tracking-[-0.035em] tabular-nums">
                {formatRs(shown)}
              </span>
              <span className="text-[15px] text-on-dark">
                {r.billing === "annual" ? t("pricing.perYear", { price: formatRs(r.effectiveMonthly) }) : t("pricing.perMonth")}
                {r.branches > 1 ? t("pricing.branchesSuffix", { count: r.branches }) : ""}
              </span>
            </div>
          </div>

          <dl className="m-0 flex flex-col border-t border-ink-line">
            {breakdown(i18n, r).map((b, i) => (
              <div key={i} className="flex justify-between gap-4 border-b border-ink-line py-2.5 text-[14px]">
                <dt className={b.strong ? "font-semibold text-white" : "text-on-dark"}>{b.label}</dt>
                <dd className={`m-0 whitespace-nowrap tabular-nums ${b.good ? "text-good-on-dark" : "text-white"} ${b.strong ? "font-semibold" : ""}`}>{b.amount}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto flex gap-3 rounded-2xl bg-ink-2 p-4 text-[14px] leading-snug text-on-dark">
            <Info size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <p className="m-0">
              <strong className="font-semibold text-white">{t("pricing.disclaimerStrong")}</strong>{t("pricing.disclaimerText")}
            </p>
          </div>

          {hasWhatsApp && (
            <a
              href={whatsappLink(quoteMessage(i18n, r))}
              target="_blank"
              rel="noopener"
              className="inline-flex h-14 min-w-0 items-center justify-center gap-2 rounded-full bg-white px-4 font-semibold text-ink no-underline transition-colors hover:bg-soft"
            >
              <span className="shrink-0 text-whatsapp"><WhatsAppIcon /></span>
              <FitText text={t("pricing.quoteCta")} />
              <span className="hidden shrink-0 sm:inline-flex"><ArrowIcon /></span>
            </a>
          )}
        </div>
      </div>

      <PriceList />
    </section>
  );
}

function Stepper(props: { label: string; hint: string; value: number; min: number; max: number; onChange: (v: number) => void; noun: string }) {
  const { label, hint, value, min, max, onChange, noun } = props;
  const { t } = useI18n();
  const id = useId();
  const btn = "grid h-11 w-11 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[20px] text-ink hover:bg-soft disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-3.5 rounded-[18px] bg-soft p-5">
      <div className="flex flex-col gap-0.5">
        <span id={id} className="font-semibold">{label}</span>
        <span className="text-[14px] text-muted">{hint}</span>
      </div>
      <div className="flex items-center justify-between rounded-full bg-white p-1">
        <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={t("pricing.remove", { noun })}>−</button>
        <output aria-live="polite" aria-label={label} className="font-display text-[22px] font-bold tabular-nums">{value}</output>
        <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={t("pricing.add", { noun })}>+</button>
      </div>
    </div>
  );
}

/**
 * One line of text that shrinks its font (16px down to 11px) until it fits the space
 * it is given. Used where a longer translation would otherwise wrap or spill out.
 */
function FitText({ text, max = 16, min = 11 }: { text: string; max?: number; min?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const fit = () => {
      let size = max;
      el.style.fontSize = `${size}px`;
      while (el.scrollWidth > el.clientWidth && size > min) {
        size -= 0.5;
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    // The parent's width is set by the layout, not by this text, so watching it cannot loop.
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit); // re-measure once the Sinhala web font has loaded
    return () => ro.disconnect();
  }, [text, max, min]);

  return (
    <span ref={ref} className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
      {text}
    </span>
  );
}
