import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Bento } from "@/components/Bento";
import { FlightPath } from "@/components/FlightPath";
import { Reveal } from "@/components/Reveal";
import { Socials } from "@/components/Socials";
import { LogoMark } from "@/components/Logo";
import { BusyworkCalculator } from "@/components/BusyworkCalculator";
import { ScrollProgress } from "@/components/ScrollProgress";
import { site } from "@/lib/site";
import { getDict, isLang } from "@/lib/i18n";

const stack = [
  "Next.js",
  "React",
  "TypeScript",
  ".NET",
  "Azure",
  "Vercel",
  "Node.js",
  "Postgres",
  "Stripe",
  "Shopify",
  "React Native",
  "OpenAI",
  "Claude",
  "Dynamics 365",
  "Figma",
];

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const start = `/${lang}/start`;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: t.htmlLang,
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
    inLanguage: t.htmlLang,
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
      <ScrollProgress />
      <Header t={t} lang={lang} />
      <main id="main">
        {/* 1. Hero */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-copy">
            <span className="eyebrow">{t.hero.eyebrow}</span>
            <h1 id="hero-title" className="hero-title">
              <span className="hero-line">
                <span>{t.hero.l1}</span>
              </span>
              <span className="hero-line">
                <span>{t.hero.l2}</span>
              </span>
            </h1>
            <div className="hero-side">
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
            </div>
          </div>
          <div className="wrap">
            <div className="hero-photo">
              <Image
                src="https://images.unsplash.com/photo-1559070041-bd63cfe57127"
                alt={t.hero.alt}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1240px) 100vw, 1200px"
                className="hero-img"
              />
              <div className="float float-1" aria-hidden="true">
                <span className="float-dot green" />
                <div>
                  <b>{t.hero.f1}</b>
                  <small>{t.hero.f1s}</small>
                </div>
              </div>
              <div className="float float-2" aria-hidden="true">
                <span className="float-dot orange" />
                <div>
                  <b>{t.hero.f2}</b>
                  <small>{t.hero.f2s}</small>
                </div>
              </div>
              <div className="photo-hud" aria-hidden="true">
                <span>
                  SPD <b>M 1.0</b>
                </span>
                <span>
                  ALT <b>FL350</b>
                </span>
                <span>
                  ORIGIN <b>YUL</b>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Built with */}
        <section className="marquee" aria-label={t.marquee}>
          <p className="marquee-label">{t.marquee}</p>
          <div className="marquee-track">
            {[0, 1].map((n) => (
              <ul key={n} aria-hidden={n === 1}>
                {stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            ))}
          </div>
        </section>

        {/* 3. Problem */}
        <section className="section section-tight" aria-labelledby="pain-title">
          <div className="wrap pain-grid">
            <Reveal className="pain-head">
              <span className="eyebrow">{t.pain.eyebrow}</span>
              <h2 id="pain-title" className="h2">
                {t.pain.h} <span className="accent">{t.pain.hAccent}</span>
              </h2>
            </Reveal>
            <ol className="pain-list">
              {t.pain.items.map((p, i) => (
                <li key={p.title}>
                  <Reveal delay={i * 90} className="pain-row">
                    <span className="pain-n">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{p.title}</h3>
                      <p>{p.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
          <Reveal className="wrap fix-line">
            <p>{t.pain.fix}</p>
            <Link href={start} className="text-link fix-link">
              {t.hero.cta} →
            </Link>
          </Reveal>
        </section>

        {/* 4. What we build */}
        <section id="services" className="section" aria-labelledby="services-title">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesJsonLd) }} />
          <Reveal className="wrap section-head">
            <span className="eyebrow">{t.services.eyebrow}</span>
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

        {/* 5. Calculator */}
        <section id="calculator" className="section section-calc" aria-labelledby="calc-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">{t.calc.eyebrow}</span>
            <h2 id="calc-title" className="h2">
              {t.calc.h} <span className="accent">{t.calc.hAccent}</span>
            </h2>
            <p className="muted narrow">{t.calc.sub}</p>
          </Reveal>
          <Reveal className="wrap">
            <BusyworkCalculator t={t.calc} lang={lang} />
          </Reveal>
        </section>

        {/* 6. Process */}
        <FlightPath t={t.process} />

        {/* 7. Why us */}
        <section id="why" className="section" aria-labelledby="why-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">{t.why.eyebrow}</span>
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
              <span className="eyebrow">{t.faq.eyebrow}</span>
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

      <footer className="footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <Link href={`/${lang}`} className="brand" aria-label={t.nav.home}>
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
            <Link href={lang === "en" ? "/fr" : "/en"} hrefLang={lang === "en" ? "fr" : "en"}>
              {t.nav.lang}
            </Link>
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
