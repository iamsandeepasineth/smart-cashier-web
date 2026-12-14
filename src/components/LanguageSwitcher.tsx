import { LANGUAGES, useI18n } from "../i18n";

/** EN | සිං toggle. Each button is labelled with the language's own name. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang, m, t } = useI18n();
  return (
    <div role="group" aria-label={t("language.label")} className={`inline-flex rounded-full border border-line-3 bg-white p-0.5 ${className}`}>
      {LANGUAGES.map((l) => {
        const on = l === lang;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={on}
            aria-label={m.language[l]}
            title={m.language[l]}
            onClick={() => setLang(l)}
            className={`h-9 min-w-11 cursor-pointer rounded-full px-3 text-[14px] font-semibold transition-colors ${
              on ? "bg-ink text-white" : "bg-transparent text-ink hover:bg-soft"
            }`}
          >
            {m.language.short[l]}
          </button>
        );
      })}
    </div>
  );
}
