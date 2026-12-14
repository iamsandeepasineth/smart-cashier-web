import type { LucideIcon } from "lucide-react";
import {
  BadgePercent, ClipboardList, Landmark, Network, Package, PiggyBank, ScanBarcode, ShieldCheck, Smartphone, Undo2, Wallet,
} from "lucide-react";
import { useI18n, type Messages } from "../i18n";
import { H2, Reveal, section } from "./ui";

// Matches what the desktop app does today (apps/desktop). Text is in src/i18n/*.json under features.items.
const FEATURES: { id: keyof Messages["features"]["items"]; icon: LucideIcon }[] = [
  { id: "checkout", icon: ScanBarcode },
  { id: "batches", icon: Package },
  { id: "wholesale", icon: BadgePercent },
  { id: "returns", icon: Undo2 },
  { id: "grns", icon: ClipboardList },
  { id: "cheques", icon: Landmark },
  { id: "repairs", icon: Smartphone },
  { id: "installments", icon: Wallet },
  { id: "profit", icon: PiggyBank },
  { id: "staff", icon: ShieldCheck },
];

export function Features() {
  const { t, m } = useI18n();
  return (
    <section id="features" className={`${section} pt-24 sm:pt-32`}>
      <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <H2 className="max-w-[640px]">{t("features.title")}</H2>
        <p className="m-0 max-w-[420px] text-muted">
          {t("features.intro")}
        </p>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ id, icon: Icon }, i) => (
          <Reveal key={id} delay={(i % 4) * 70}>
            <article className="flex h-full flex-col gap-3.5 rounded-[22px] bg-soft p-7 transition-transform duration-200 hover:-translate-y-1">
              <Icon size={32} strokeWidth={1.7} aria-hidden="true" />
              <h3 className="m-0 font-display text-[22px] font-semibold tracking-[-0.01em]">{m.features.items[id].title}</h3>
              <p className="m-0 text-[16px] text-muted">{m.features.items[id].text}</p>
            </article>
          </Reveal>
        ))}
        <Reveal className="md:col-span-2" delay={140}>
          <article className="flex h-full flex-col gap-3.5 rounded-[22px] bg-ink p-7 text-white transition-transform duration-200 hover:-translate-y-1">
            <Network size={32} strokeWidth={1.7} aria-hidden="true" />
            <h3 className="m-0 font-display text-[22px] font-semibold tracking-[-0.01em]">{t("features.sync.title")}</h3>
            <p className="m-0 max-w-[520px] text-[16px] text-on-dark">
              {t("features.sync.text")}
            </p>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
