import { pageFaq } from "../lib/content";
import { usePageId } from "../lib/page";
import { useI18n } from "../i18n";
import { Eyebrow, H2, section } from "./ui";

/**
 * Questions and answers. The answers sit in the HTML even when closed (<details>),
 * so search engines and AI tools can read and quote them.
 */
export function Faq({ title, id = "faq" }: { title?: string; id?: string }) {
  const { t, lang } = useI18n();
  // Which questions appear on which page is set in PAGE_FAQ (src/lib/content.ts).
  const items = pageFaq(lang, usePageId()) ?? [];
  if (items.length === 0) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${section} pt-24 sm:pt-32`}>
      <div className="mx-auto max-w-[860px]">
        {!title && <Eyebrow center>{t("faq.eyebrow")}</Eyebrow>}
        <H2 id={`${id}-title`} className="mb-10 text-center">{title ?? t("faq.title")}</H2>
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <details key={item.id} id={`${id}-${item.id}`} className="faq group rounded-[18px] bg-soft px-6 open:bg-white open:ring-1 open:ring-line-2">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-[18px] font-semibold text-ink">
                <h3 className="m-0 text-[inherit] font-[inherit]">{item.q}</h3>
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[20px] leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="m-0 pb-6 text-[16px] text-body">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
