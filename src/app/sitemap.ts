import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { absolute, alternatesFor, href, routes, type RouteName } from "@/lib/routes";
import { SERVICE_IDS, serviceAlternates, serviceHref } from "@/lib/services";
import { pairOf, postHref, posts } from "@/content/blog";
import { localeTags } from "@/i18n/config";

const priority: Record<RouteName, number> = { home: 1, services: 0.9, blog: 0.7, privacy: 0.2, start: 0.6 };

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
  const pages = (Object.keys(routes) as RouteName[]).filter((r) => r !== "start").flatMap((route) =>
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
  const articles = locales.flatMap((locale) =>
    posts[locale].map((p) => {
      const languages: Record<string, string> = {};
      for (const l of locales) {
        const q = pairOf(l, p.pair);
        if (q) languages[localeTags[l].hreflang] = absolute(postHref(l, q.slug));
      }
      return { url: absolute(postHref(locale, p.slug)), lastModified: new Date(p.date), changeFrequency: "yearly" as const, priority: 0.6, alternates: { languages } };
    }),
  );
  return [...pages, ...services, ...articles];
}
