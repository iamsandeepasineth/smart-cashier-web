import { GraduationCap, Headset, Sparkles, Timer, type LucideIcon } from "lucide-react";
import { useI18n } from "../i18n";
import { Eyebrow, H2, Reveal, section } from "./ui";

const ICONS: Record<string, LucideIcon> = {
  fixes: Timer,
  updates: Sparkles,
  training: GraduationCap,
  support: Headset,
};

/** Customer care: fix times, monthly updates, free staff training, 24x7 support. */
export function Care() {
  const { t, m } = useI18n();
  return (
    <section id="support" className={`${section} pt-24 sm:pt-32`}>
      <Reveal className="max-w-[640px]">
        <Eyebrow>{t("care.eyebrow")}</Eyebrow>
        <H2>{t("care.title")}</H2>
        <p className="m-0 mt-5 text-muted">{t("care.text")}</p>
      </Reveal>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {m.care.items.map((item, i) => {
          const Icon = ICONS[item.id] ?? Headset;
          return (
            <Reveal key={item.id} delay={i * 80} className="flex flex-col gap-3 rounded-[24px] bg-soft p-6">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white">
                <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <h3 className="m-0 font-display text-[19px] font-semibold leading-snug text-ink">{item.title}</h3>
              <p className="m-0 text-[15px] text-muted">{item.text}</p>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
