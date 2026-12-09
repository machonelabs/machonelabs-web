import { locales, localeTags, defaultLocale, type Locale } from "@/i18n/config";
import { site } from "@/lib/site";

/**
 * Single source of truth for every public route.
 * Build links with `href(locale, "start")` instead of hand-written strings.
 */
export const routes = {
  home: "",
  services: "/services",
  blog: "/blog",
  privacy: "/privacy",
  start: "/start",
} as const;

export type RouteName = keyof typeof routes;

export const href = (locale: Locale, route: RouteName = "home", hash?: string) =>
  `/${locale}${routes[route]}${hash ? `#${hash}` : ""}`;

/** Canonical + hreflang alternates for a route, used by generateMetadata and the sitemap. */
export function alternatesFor(locale: Locale, route: RouteName = "home") {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeTags[l].hreflang] = href(l, route);
  languages["x-default"] = href(defaultLocale, route);
  return { canonical: href(locale, route), languages };
}

export const absolute = (path: string) => `${site.url}${path}`;
