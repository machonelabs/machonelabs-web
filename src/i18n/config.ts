/**
 * Locale configuration. Safe to import anywhere (server, client, proxy).
 * Dictionaries themselves are loaded only on the server via `get-dictionary.ts`.
 */
export const locales = ["en", "fr"] as const;
export const defaultLocale = "en" satisfies Locale;

export type Locale = (typeof locales)[number];

/** Type guard that narrows an arbitrary route param to a supported locale. */
export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** BCP 47 tags used for <html lang>, hreflang and Open Graph. */
export const localeTags: Record<Locale, { hreflang: string; og: string }> = {
  en: { hreflang: "en-CA", og: "en_CA" },
  fr: { hreflang: "fr-CA", og: "fr_CA" },
};

/** Cookie that remembers the visitor's last chosen language. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export const otherLocale = (locale: Locale): Locale => (locale === "en" ? "fr" : "en");
