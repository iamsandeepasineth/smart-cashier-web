import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import en from "./en.json";
import si from "./si.json";

/**
 * Website languages. Every piece of text lives in one JSON file per language:
 *   src/i18n/en.json  - English (the reference: every key must exist here)
 *   src/i18n/si.json  - Sinhala (same keys, translated values)
 * To change wording, edit the JSON. To add a key, add it to both files.
 */
export type Messages = typeof en;
export const LANGUAGES = ["en", "si"] as const;
export type Lang = (typeof LANGUAGES)[number];
export const DEFAULT_LANG: Lang = "en";

// `si` must have the same shape as `en`; TypeScript flags a missing key here.
export const MESSAGES: Record<Lang, Messages> = { en, si };

const STORAGE_KEY = "smart-cashier-lang";

type Vars = Record<string, string | number>;

/** Dotted paths to every text value, e.g. "hero.download". */
type TextPath<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : T[K] extends readonly unknown[]
      ? never
      : TextPath<T[K], `${P}${K}.`>;
}[keyof T & string];
export type TextKey = TextPath<Messages>;

/** Fills {name} placeholders. */
export function format(text: string, vars?: Vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in vars ? String(vars[name]) : all));
}

function lookup(messages: Messages, key: string): string | undefined {
  const value = key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
  return typeof value === "string" ? value : undefined;
}

export function translate(lang: Lang, key: TextKey, vars?: Vars) {
  // Fall back to English, then to the key itself, so a gap never shows a blank.
  return format(lookup(MESSAGES[lang], key) ?? lookup(MESSAGES.en, key) ?? key, vars);
}

const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGUAGES as readonly string[]).includes(v);

/** ?lang=si in the address, then the visitor's last choice, then the browser language. */
export function initialLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (isLang(fromUrl)) return fromUrl;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* storage blocked - fine */
  }
  const browser = (navigator.languages ?? [navigator.language]).map((l) => l.toLowerCase());
  return browser.some((l) => l.startsWith("si")) ? "si" : DEFAULT_LANG;
}

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** All messages of the current language, for lists and keys picked at run time. */
  m: Messages;
  t: (key: TextKey, vars?: Vars) => string;
  /** Picks the "one" or "other" form for a count. */
  plural: (forms: { one: string; other: string }, count: number, vars?: Vars) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked - fine */
    }
  }, []);

  // Keep <html lang>, the tab title and the description in step with the language.
  useEffect(() => {
    const m = MESSAGES[lang];
    document.documentElement.lang = lang;
    document.title = m.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.meta.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", m.meta.title);
  }, [lang]);

  const value = useMemo<I18n>(() => {
    const m = MESSAGES[lang];
    return {
      lang,
      setLang,
      m,
      t: (key, vars) => translate(lang, key, vars),
      plural: (forms, count, vars) => format(count === 1 ? forms.one : forms.other, { count, ...vars }),
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <LanguageProvider>");
  return ctx;
}
