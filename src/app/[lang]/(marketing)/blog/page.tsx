import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { hasLocale, localeTags, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { posts, postHref } from "@/content/blog";
import { absolute, alternatesFor, href } from "@/lib/routes";
import { site } from "@/lib/site";

const copy = {
  en: { title: "Blog: websites, apps and AI for small businesses", description: "Plain-language guides on websites, apps, SaaS, AI agents and automation for small businesses, from Mach One Labs in Montreal.", h1: "Guides for small businesses.", lead: "Straight answers about websites, apps, AI and automation, without the jargon.", home: "Home", read: "min read" },
  fr: { title: "Blogue : sites web, applications et IA pour PME", description: "Des guides en langage clair sur les sites web, applications, SaaS, agents IA et l'automatisation pour les PME, par Mach One Labs à Montréal.", h1: "Des guides pour les PME.", lead: "Des réponses claires sur les sites web, les applications, l'IA et l'automatisation, sans jargon.", home: "Accueil", read: "min de lecture" },
} as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = copy[lang];
  return {
    title: c.title,
    description: c.description,
    alternates: alternatesFor(lang, "blog"),
    openGraph: { type: "website", url: absolute(href(lang, "blog")), title: `${c.title} | ${site.name}`, description: c.description, locale: localeTags[lang].og },
  };
}

export default async function BlogIndex({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const c = copy[lang];
  const otherHref = href(otherLocale(lang), "blog");
  const fmt = new Intl.DateTimeFormat(localeTags[lang].hreflang, { dateStyle: "long" });
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: c.title,
    url: absolute(href(lang, "blog")),
    inLanguage: localeTags[lang].hreflang,
    publisher: { "@id": `${site.url}/#organization` },
    blogPost: posts[lang].map((p) => ({ "@type": "BlogPosting", headline: p.title, url: absolute(postHref(lang, p.slug)), datePublished: p.date })),
  };
  return (
    <>
      <a href="#main" className="skip-link">
        {t.footer.skip}
      </a>
      <Header t={t} lang={lang} otherHref={otherHref} />
      <main id="main" className="svc">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="svc-crumbs">
            <ol>
              <li>
                <Link href={href(lang)}>{c.home}</Link>
              </li>
              <li aria-current="page">Blog</li>
            </ol>
          </nav>
          <header className="svc-hero">
            <p className="eyebrow">Mach One Labs · Blog</p>
            <h1>{c.h1}</h1>
            <p className="svc-lead">{c.lead}</p>
          </header>
          <ul className="svc-index">
            {posts[lang].map((p) => (
              <li key={p.slug}>
                <p className="blog-meta">
                  <time dateTime={p.date}>{fmt.format(new Date(p.date))}</time> · {p.readMinutes} {c.read}
                </p>
                <h2>
                  <Link href={postHref(lang, p.slug)}>{p.title}</Link>
                </h2>
                <p>{p.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <SiteFooter t={t} lang={lang} otherHref={otherHref} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
