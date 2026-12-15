import { LANGUAGES, rememberLang, useI18n } from "../i18n";
import { localePath, routeById } from "../config/routes";
import { usePageId } from "../lib/page";

/**
 * EN | සිං toggle. Each language has its own address (/ and /si/), so both versions
 * can be found in search. The links go to the same page in the other language.
 */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, m, t } = useI18n();
  const page = routeById(usePageId());
  const path = page?.path ?? "/";
  return (
    <div role="group" aria-label={t("language.label")} className={`inline-flex rounded-full border border-line-3 bg-white p-0.5 ${className}`}>
      {LANGUAGES.map((l) => {
        const on = l === lang;
        return (
          <a
            key={l}
            href={localePath(l, path)}
            hrefLang={l}
            lang={l}
            aria-current={on ? "true" : undefined}
            aria-label={m.language[l]}
            title={m.language[l]}
            onClick={() => rememberLang(l)}
            className={`inline-flex h-9 min-w-11 items-center justify-center rounded-full px-3 text-[14px] font-semibold no-underline transition-colors ${
              on ? "bg-ink text-white" : "bg-transparent text-ink hover:bg-soft"
            }`}
          >
            {m.language.short[l]}
          </a>
        );
      })}
    </div>
  );
}
