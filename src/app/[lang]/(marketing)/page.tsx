import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { Socials } from "@/components/Socials";
import { LogoMark } from "@/components/Logo";
import { hasLocale, localeTags, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { href } from "@/lib/routes";
import { site } from "@/lib/site";
import { Bento } from "./_components/Bento";
import { FlightPath } from "./_components/FlightPath";
import { BusyworkCalculator } from "./_components/BusyworkCalculator";
import { HeroSky } from "./_components/sky/HeroSky";
import { WallStory } from "./_components/WallStory";
import { BeforeAfter } from "./_components/BeforeAfter";
import { Chapter } from "@/components/Chapter";
import { ChapterRail } from "@/components/ChapterRail";
import { ScrollText } from "@/components/ScrollText";
import { SmoothScroll } from "@/components/SmoothScroll";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const start = href(lang, "start");
  const other = otherLocale(lang);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: localeTags[lang].hreflang,
    mainEntity: t.faq.items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const servicesJsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: t.services.eyebrow,
    inLanguage: localeTags[lang].hreflang,
    itemListElement: t.footer.serviceLinks.map((name) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name, provider: { "@type": "Organization", name: site.name } },
    })),
  };

  return (
    <>
      <a href="#main" className="skip-link">
        {t.footer.skip}
      </a>
      <Header t={t} lang={lang} />
      <main id="main">
        {/* 1. Hero: live 3D sky, scroll breaks the sound barrier */}
        <HeroSky
          label={t.hero.alt}
          hint={t.hero.scroll}
          after={{ kicker: t.hero.afterKicker, title: t.hero.afterTitle, text: t.hero.afterText }}
        >
          <span className="eyebrow">{t.hero.eyebrow}</span>
          <h1 id="hero-title" className="hero-title">
            <span className="hero-line">
              <span>{t.hero.l1}</span>
            </span>
            <span className="hero-line">
              <span>{t.hero.l2}</span>
            </span>
          </h1>
          <p className="hero-lead">{t.hero.lead}</p>
          <div className="row-wrap">
            <Link href={start} className="btn btn-dark btn-lg">
              {t.hero.cta} <span aria-hidden="true">→</span>
            </Link>
            <a href="#services" className="btn btn-line btn-lg">
              {t.hero.cta2}
            </a>
          </div>
          <ul className="trust">
            {t.hero.trust.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </HeroSky>

        {/* Chapter 1. The wall: the problem */}
        <WallStory t={t.story.wall} label={t.story.chapters[0]} />

        <div className="wrap bridge">
          <ScrollText text={t.story.bridges.cost} className="statement" />
        </div>

        {/* Chapter 2. The cost */}
        <section id="calculator" className="section section-calc" aria-labelledby="calc-title">
          <Reveal className="wrap section-head">
            <Chapter n={2} label={t.story.chapters[1]} />
            <h2 id="calc-title" className="h2">
              {t.calc.h} <span className="accent">{t.calc.hAccent}</span>
            </h2>
            <p className="muted narrow">{t.calc.sub}</p>
          </Reveal>
          <Reveal className="wrap">
            <BusyworkCalculator t={t.calc} lang={lang} />
          </Reveal>
        </section>

        <div className="wrap bridge">
          <ScrollText text={t.story.bridges.build} className="statement" />
        </div>

        {/* Chapter 3. The way through */}
        <section id="services" className="section" aria-labelledby="services-title">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }} />
          <Reveal className="wrap section-head">
            <Chapter n={3} label={t.story.chapters[2]} />
            <h2 id="services-title" className="h2">
              {t.services.h} <span className="accent">{t.services.hAccent}</span>
            </h2>
            <p className="muted narrow">{t.services.sub}</p>
          </Reveal>
          <Reveal className="wrap">
            <Bento t={t.services} />
          </Reveal>
          <div className="wrap center-cta">
            <Link href={start} className="btn btn-line">
              {t.services.more}
            </Link>
          </div>
        </section>

        <div className="wrap bridge">
          <ScrollText text={t.story.bridges.flight} className="statement" />
        </div>

        {/* Chapter 4. The flight plan */}
        <FlightPath t={t.process} chapter={<Chapter n={4} label={t.story.chapters[3]} />} />

        <div className="wrap bridge">
          <ScrollText text={t.story.bridges.change} className="statement" />
        </div>

        {/* Chapter 5. What changes */}
        <BeforeAfter t={t.story.change} label={t.story.chapters[4]} />

        <div className="wrap bridge">
          <ScrollText text={t.story.bridges.why} className="statement" />
        </div>

        {/* 7. Why us */}
        <section id="why" className="section" aria-labelledby="why-title">
          <Reveal className="wrap section-head">
            <Chapter n={6} label={t.story.chapters[5]} />
            <h2 id="why-title" className="h2">
              {t.why.h} <span className="accent">{t.why.hAccent}</span>
            </h2>
          </Reveal>
          <ul className="wrap promises">
            {t.why.items.map((p, i) => (
              <li key={p.title}>
                <Reveal delay={i * 70} className="promise glass-card">
                  <span className="promise-k">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        {/* 8. FAQ */}
        <section id="faq" className="section section-faq" aria-labelledby="faq-title">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
          <div className="wrap faq-grid">
            <Reveal className="section-head faq-head">
              <Chapter n={7} label={t.story.chapters[6]} />
              <h2 id="faq-title" className="h2">
                {t.faq.h} <span className="accent">{t.faq.hAccent}</span>
              </h2>
              <p className="muted">
                {t.faq.other}{" "}
                <a href={`mailto:${site.email}`} className="text-link">
                  {t.faq.email}
                </a>
                .
              </p>
            </Reveal>
            <div className="faq-list glass-card">
              {t.faq.items.map((f) => (
                <details key={f.q} className="faq">
                  <summary>
                    {f.q}
                    <span className="faq-icon" aria-hidden="true" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Final CTA */}
        <section id="contact" className="cta" aria-labelledby="contact-title">
          <Image
            src="https://images.unsplash.com/photo-1529947327457-8f5cb53bc1b6"
            alt=""
            fill
            sizes="100vw"
            className="cta-img"
          />
          <Reveal className="wrap cta-inner">
            <span className="eyebrow">{t.cta.eyebrow}</span>
            <h2 id="contact-title" className="cta-title">
              {t.cta.h}
            </h2>
            <p className="cta-lead">{t.cta.lead}</p>
            <div className="row-wrap center-row">
              <Link href={start} className="btn btn-dark btn-lg">
                {t.cta.button} <span aria-hidden="true">→</span>
              </Link>
              <a href={`mailto:${site.email}`} className="btn btn-line btn-lg">
                {site.email}
              </a>
            </div>
          </Reveal>
        </section>
      </main>
      <ChapterRail
        label={t.story.rail}
        chapters={["wall", "calculator", "services", "process", "change", "why", "faq"].map((id, i) => ({
          id,
          label: t.story.chapters[i],
        }))}
      />
      <SmoothScroll />

      <footer className="footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <Link href={href(lang)} className="brand" aria-label={t.nav.home}>
              <LogoMark size={30} />
              <span>Mach One Labs</span>
            </Link>
            <p className="muted">{t.footer.tagline}</p>
            <Socials label={t.footer.social} />
          </div>
          <nav aria-label={t.footer.services} className="footer-col">
            <h2>{t.footer.services}</h2>
            {t.footer.serviceLinks.map((s) => (
              <a key={s} href="#services">
                {s}
              </a>
            ))}
          </nav>
          <nav aria-label={t.footer.company} className="footer-col">
            <h2>{t.footer.company}</h2>
            <a href="#process">{t.nav.process}</a>
            <a href="#why">{t.nav.why}</a>
            <a href="#faq">{t.nav.faq}</a>
            <Link href={start}>{t.nav.cta}</Link>
          </nav>
          <div className="footer-col">
            <h2>{t.footer.contact}</h2>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span className="muted">{t.footer.location}</span>
            <a href={href(other)} hrefLang={other}>
              {t.nav.lang}
            </a>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>
            © {new Date().getFullYear()} Mach One Labs. {t.footer.rights}
          </span>
          <span className="mono">YUL · 45.47°N 73.74°W</span>
        </div>
        <svg className="footer-word" viewBox="0 0 1200 150" aria-hidden="true" focusable="false">
          <text x="600" y="128" textAnchor="middle" textLength="1180" lengthAdjust="spacingAndGlyphs">
            MACH ONE LABS
          </text>
        </svg>
      </footer>
    </>
  );
}
