import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { hasLocale, localeTags, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getServices } from "@/i18n/services";
import { absolute, alternatesFor, href } from "@/lib/routes";
import { SERVICE_IDS, serviceHref } from "@/lib/services";
import { site } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = getServices(lang).index;
  return {
    title: c.title,
    description: c.description,
    alternates: alternatesFor(lang, "services"),
    openGraph: { type: "website", url: absolute(href(lang, "services")), title: `${c.title} | ${site.name}`, description: c.description, locale: localeTags[lang].og },
  };
}

export default async function ServicesIndex({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const copy = getServices(lang);
  const other = otherLocale(lang);
  const otherHref = href(other, "services");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: copy.index.h1,
        itemListElement: SERVICE_IDS.map((id, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: copy.items[id].name,
          url: absolute(serviceHref(lang, id)),
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: copy.ui.home, item: absolute(href(lang)) },
          { "@type": "ListItem", position: 2, name: copy.ui.services, item: absolute(href(lang, "services")) },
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
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="svc-crumbs">
            <ol>
              <li>
                <Link href={href(lang)}>{copy.ui.home}</Link>
              </li>
              <li aria-current="page">{copy.ui.services}</li>
            </ol>
          </nav>
          <header className="svc-hero">
            <p className="eyebrow">{copy.ui.eyebrow}</p>
            <h1>{copy.index.h1}</h1>
            <p className="svc-lead">{copy.index.lead}</p>
          </header>
          <ul className="svc-index">
            {SERVICE_IDS.map((id) => {
              const s = copy.items[id];
              return (
                <li key={id}>
                  <h2>
                    <Link href={serviceHref(lang, id)}>{s.name}</Link>
                  </h2>
                  <p>{s.lead}</p>
                  <Link href={serviceHref(lang, id)} className="text-link" aria-label={`${copy.ui.learn}: ${s.name}`}>
                    {copy.ui.learn} →
                  </Link>
                </li>
              );
            })}
          </ul>
          <section className="svc-cta" aria-labelledby="svc-cta">
            <h2 id="svc-cta">{t.cta.h}</h2>
            <p>{t.cta.lead}</p>
            <Link href={href(lang, "start")} className="btn btn-dark btn-lg">
              {t.cta.button}
            </Link>
          </section>
        </div>
      </main>
      <SiteFooter t={t} lang={lang} otherHref={otherHref} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
