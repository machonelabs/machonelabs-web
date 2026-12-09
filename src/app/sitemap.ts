import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { absolute, alternatesFor, href, routes, type RouteName } from "@/lib/routes";
import { SERVICE_IDS, serviceAlternates, serviceHref } from "@/lib/services";

const priority: Record<RouteName, number> = { home: 1, services: 0.9, start: 0.6 };

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const abs = (languages: Record<string, string>) =>
    Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, absolute(v)]));
  const services = SERVICE_IDS.flatMap((id) =>
    locales.map((locale) => ({
      url: absolute(serviceHref(locale, id)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
      alternates: { languages: abs(serviceAlternates(locale, id).languages) },
    })),
  );
  const pages = (Object.keys(routes) as RouteName[]).flatMap((route) =>
    locales.map((locale) => {
      const { languages } = alternatesFor(locale, route);
      return {
        url: absolute(href(locale, route)),
        lastModified,
        changeFrequency: "monthly" as const,
        priority: priority[route],
        alternates: {
          languages: Object.fromEntries(Object.entries(languages).map(([k, v]) => [k, absolute(v)])),
        },
      };
    }),
  );
  return [...pages, ...services];
}
