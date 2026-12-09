import { locales, localeTags, defaultLocale, type Locale } from "@/i18n/config";

/** Service landing pages (ids, localized slugs and links). Safe to import anywhere. */
export const SERVICE_IDS = ["websites", "apps", "saas", "ai-agents", "automation"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

/** URL slug of each service, per language: the words people search for. */
export const SERVICE_SLUGS: Record<Locale, Record<ServiceId, string>> = {
  en: {
    websites: "website-design-montreal",
    apps: "app-development-montreal",
    saas: "saas-development",
    "ai-agents": "ai-agents-for-small-business",
    automation: "business-automation",
  },
  fr: {
    websites: "creation-site-web-montreal",
    apps: "developpement-application-montreal",
    saas: "developpement-saas",
    "ai-agents": "agents-ia-pme",
    automation: "automatisation-entreprise",
  },
};

export const serviceIdFromSlug = (lang: Locale, slug: string): ServiceId | undefined =>
  SERVICE_IDS.find((id) => SERVICE_SLUGS[lang][id] === slug);

export const serviceHref = (lang: Locale, id: ServiceId) => `/${lang}/services/${SERVICE_SLUGS[lang][id]}`;

/** Canonical + hreflang alternates for a service page. */
export function serviceAlternates(lang: Locale, id: ServiceId) {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeTags[l].hreflang] = serviceHref(l, id);
  languages["x-default"] = serviceHref(defaultLocale, id);
  return { canonical: serviceHref(lang, id), languages };
}

/** Footer "Services" labels, in order, map to these pages. */
export const FOOTER_SERVICE_ORDER: ServiceId[] = ["websites", "apps", "saas", "ai-agents", "automation"];
