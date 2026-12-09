import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/SiteFooter";
import { hasLocale, localeTags, locales, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getServices } from "@/i18n/services";
import { absolute, href } from "@/lib/routes";
import { SERVICE_IDS, SERVICE_SLUGS, serviceAlternates, serviceHref, serviceIdFromSlug } from "@/lib/services";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((lang) => SERVICE_IDS.map((id) => ({ lang, slug: SERVICE_SLUGS[lang][id] })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const id = serviceIdFromSlug(lang, slug);
  if (!id) return {};
  const s = getServices(lang).items[id];
  const url = absolute(serviceHref(lang, id));
  return {
    title: s.title,
    description: s.description,
    alternates: serviceAlternates(lang, id),
    openGraph: { type: "website", url, title: `${s.title} | ${site.name}`, description: s.description, locale: localeTags[lang].og },
    twitter: { card: "summary_large_image", title: `${s.title} | ${site.name}`, description: s.description },
  };
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const id = serviceIdFromSlug(lang, slug);
  if (!id) notFound();
  const t = await getDictionary(lang);
  const copy = getServices(lang);
  const s = copy.items[id];
  const ui = copy.ui;
  const other = otherLocale(lang);
  const otherHref = serviceHref(other, id);
  const start = href(lang, "start");
  const url = absolute(serviceHref(lang, id));
  const inLanguage = localeTags[lang].hreflang;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: s.h1.replace(/\.$/, ""),
        serviceType: s.name,
        description: s.description,
        url,
        inLanguage,
        provider: { "@id": `${site.url}/#organization` },
        areaServed: [
          { "@type": "City", name: "Montreal" },
          { "@type": "Country", name: "Canada" },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: ui.includes,
          itemListElement: s.includes.map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.title, description: x.text } })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ui.home, item: absolute(href(lang)) },
          { "@type": "ListItem", position: 2, name: ui.services, item: absolute(href(lang, "services")) },
          { "@type": "ListItem", position: 3, name: s.name, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage,
        mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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
                <Link href={href(lang)}>{ui.home}</Link>
              </li>
              <li>
                <Link href={href(lang, "services")}>{ui.services}</Link>
              </li>
              <li aria-current="page">{s.name}</li>
            </ol>
          </nav>

          <header className="svc-hero">
            <p className="eyebrow">{ui.eyebrow}</p>
            <h1>{s.h1}</h1>
            <p className="svc-lead">{s.lead}</p>
            <div className="svc-actions">
              <Link href={start} className="btn btn-dark btn-lg">
                {t.cta.button}
              </Link>
              <a href={`mailto:${site.email}`} className="btn btn-line btn-lg">
                {ui.book}
              </a>
            </div>
          </header>

          <section className="svc-section" aria-labelledby="svc-includes">
            <h2 id="svc-includes">{ui.includes}</h2>
            <ul className="svc-grid">
              {s.includes.map((x) => (
                <li key={x.title}>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="svc-section svc-split" aria-labelledby="svc-fit">
            <h2 id="svc-fit">{ui.fit}</h2>
            <ul className="svc-fit">
              {s.fit.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>

          <section className="svc-section" aria-labelledby="svc-process">
            <h2 id="svc-process">{ui.process}</h2>
            <ol className="svc-steps">
              {t.process.steps.map((p, i) => (
                <li key={p.title}>
                  <span className="svc-step-n">0{i + 1}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="svc-section svc-split" aria-labelledby="svc-faq">
            <h2 id="svc-faq">{ui.faq}</h2>
            <div className="svc-faq">
              {s.faqs.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="svc-section" aria-labelledby="svc-related">
            <h2 id="svc-related">{ui.related}</h2>
            <ul className="svc-related">
              {SERVICE_IDS.filter((x) => x !== id).map((x) => (
                <li key={x}>
                  <Link href={serviceHref(lang, x)}>
                    <span>{copy.items[x].name}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="svc-cta" aria-labelledby="svc-cta">
            <h2 id="svc-cta">{t.cta.h}</h2>
            <p>{t.cta.lead}</p>
            <Link href={start} className="btn btn-dark btn-lg">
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
