import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap =>
    (["en", "fr"] as const).map((lang) => ({
      url: `${site.url}/${lang}${path}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority,
      alternates: {
        languages: { "en-CA": `${site.url}/en${path}`, "fr-CA": `${site.url}/fr${path}` },
      },
    }));
  return [...page("", 1), ...page("/start", 0.8)];
}
