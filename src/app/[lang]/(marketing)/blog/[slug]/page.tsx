import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { Prose } from "@/components/Prose";
import { hasLocale, localeTags, locales, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPost, pairOf, postHref, posts } from "@/content/blog";
import { absolute, href } from "@/lib/routes";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((lang) => posts[lang].map((p) => ({ lang, slug: p.slug })));
}
export const dynamicParams = false;

const ui = {
  en: { home: "Home", read: "min read", cta: "Have a project in mind?", ctaText: "Tell us about it in about a minute and get a suggested plan right away." },
  fr: { home: "Accueil", read: "min de lecture", cta: "Vous avez un projet en tête?", ctaText: "Parlez-nous-en en une minute environ et recevez un plan suggéré tout de suite." },
} as const;

function languages(lang: (typeof locales)[number], pair: string) {
  const out: Record<string, string> = {};
  for (const l of locales) {
    const q = pairOf(l, pair);
    if (q) out[localeTags[l].hreflang] = postHref(l, q.slug);
  }
  const en = pairOf("en", pair);
  if (en) out["x-default"] = postHref("en", en.slug);
  return out;
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const p = getPost(lang, slug);
  if (!p) return {};
  const url = absolute(postHref(lang, p.slug));
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: postHref(lang, p.slug), languages: languages(lang, p.pair) },
    openGraph: { type: "article", url, title: p.title, description: p.description, locale: localeTags[lang].og, publishedTime: p.date },
    twitter: { card: "summary_large_image", title: p.title, description: p.description },
  };
}

export default async function BlogPost({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const p = getPost(lang, slug);
  if (!p) notFound();
  const t = await getDictionary(lang);
  const u = ui[lang];
  const other = otherLocale(lang);
  const twin = pairOf(other, p.pair);
  const otherHref = twin ? postHref(other, twin.slug) : href(other, "blog");
  const url = absolute(postHref(lang, p.slug));
  const fmt = new Intl.DateTimeFormat(localeTags[lang].hreflang, { dateStyle: "long" });
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: p.title,
        description: p.description,
        url,
        mainEntityOfPage: url,
        datePublished: p.date,
        dateModified: p.date,
        inLanguage: localeTags[lang].hreflang,
        image: `${site.url}/opengraph-image.png`,
        author: { "@id": `${site.url}/#organization` },
        publisher: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: u.home, item: absolute(href(lang)) },
          { "@type": "ListItem", position: 2, name: "Blog", item: absolute(href(lang, "blog")) },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
  return (
    <>
      <a href="#main" className="skip-link">
        {t.footer.skip}
      </a>
      <Header t={t} lang={lang} otherHref={otherHref} />
      <main id="main" className="svc">
        <article className="wrap blog-article">
          <nav aria-label="Breadcrumb" className="svc-crumbs">
            <ol>
              <li>
                <Link href={href(lang)}>{u.home}</Link>
              </li>
              <li>
                <Link href={href(lang, "blog")}>Blog</Link>
              </li>
            </ol>
          </nav>
          <header className="blog-head">
            <p className="blog-meta">
              <time dateTime={p.date}>{fmt.format(new Date(p.date))}</time> · {p.readMinutes} {u.read} · Mach One Labs
            </p>
            <h1>{p.title}</h1>
            <p className="svc-lead">{p.description}</p>
          </header>
          <Prose blocks={p.body} />
          <section className="svc-cta" aria-labelledby="post-cta">
            <h2 id="post-cta">{u.cta}</h2>
            <p>{u.ctaText}</p>
            <Link href={href(lang, "start")} className="btn btn-dark btn-lg">
              {t.cta.button}
            </Link>
          </section>
        </article>
      </main>
      <SiteFooter t={t} lang={lang} otherHref={otherHref} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
