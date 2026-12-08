import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { absolute, alternatesFor, href, routes, type RouteName } from "@/lib/routes";

const priority: Record<RouteName, number> = { home: 1, start: 0.8 };

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return (Object.keys(routes) as RouteName[]).flatMap((route) =>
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
}
