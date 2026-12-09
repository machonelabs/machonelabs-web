import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { Prose } from "@/components/Prose";
import { hasLocale, localeTags, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { privacy, UPDATED } from "@/content/privacy";
import { alternatesFor, href } from "@/lib/routes";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = privacy[lang];
  return { title: c.title, description: c.description, alternates: alternatesFor(lang, "privacy") };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const c = privacy[lang];
  const otherHref = href(otherLocale(lang), "privacy");
  const date = new Intl.DateTimeFormat(localeTags[lang].hreflang, { dateStyle: "long" }).format(new Date(UPDATED));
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
                <Link href={href(lang)}>{lang === "fr" ? "Accueil" : "Home"}</Link>
              </li>
              <li aria-current="page">{c.title}</li>
            </ol>
          </nav>
          <header className="blog-head">
            <p className="blog-meta">
              {c.updated}: <time dateTime={UPDATED}>{date}</time>
            </p>
            <h1>{c.title}</h1>
            <p className="svc-lead">{c.lead}</p>
          </header>
          <Prose blocks={c.body} />
        </article>
      </main>
      <SiteFooter t={t} lang={lang} otherHref={otherHref} />
    </>
  );
}
