import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { RotatingWord } from "@/components/RotatingWord";
import { Bento } from "@/components/Bento";
import { FlightPath } from "@/components/FlightPath";
import { Reveal } from "@/components/Reveal";
import { Socials } from "@/components/Socials";
import { LogoMark } from "@/components/Logo";
import { site } from "@/lib/site";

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

const pains = [
  {
    title: "Your website isn't bringing in customers.",
    text: "It looks okay, but nobody books, buys or calls. Or it's slow, hard to update and embarrassing on a phone.",
  },
  {
    title: "You're doing the same tasks every single day.",
    text: "Copying data between apps, chasing invoices, answering the same messages. Hours gone every week.",
  },
  {
    title: "You have an idea, but no one to build it.",
    text: "Agencies are expensive and slow. Freelancers disappear. You just want it built properly.",
  },
];

const promises = [
  { k: "01", title: "A fixed quote first", text: "A written plan, timeline and fixed price before any work starts. No surprise invoices." },
  { k: "02", title: "A demo every week", text: "A live preview link from week one, so you see real progress, not status reports." },
  { k: "03", title: "You own everything", text: "Code, designs, accounts and domains are yours. No lock-in, ever." },
  { k: "04", title: "Talk to the builder", text: "No account managers in the middle. You speak directly with the developer." },
  { k: "05", title: "Fast and found", text: "Built for speed, search engines and phones from day one." },
  { k: "06", title: "Here after launch", text: "Fixes, updates and new features when you need them. Replies within one business day." },
];

const faqs = [
  {
    q: "How much does a project cost?",
    a: "Every project is different, so we don't guess. After a free 20-minute call you get a fixed quote in writing, so you know the full price before anything starts.",
  },
  {
    q: "How long does it take?",
    a: "A website is usually a matter of weeks, while apps and SaaS products take longer. Your plan includes a clear timeline, and you see progress every week.",
  },
  {
    q: "Do I own the code and the website?",
    a: "Yes. Everything we build is yours: code, designs, domains and accounts. If you ever want to move on, you take it all with you.",
  },
  {
    q: "Can you work with what I already have?",
    a: "Absolutely. We can redesign or speed up an existing site, add features to an app, or connect the tools you already use.",
  },
  {
    q: "What happens after launch?",
    a: "We show you how everything works and stay available for fixes, updates and new features. Most clients keep us on for ongoing improvements.",
  },
  {
    q: "Do you only work with businesses in Montreal?",
    a: "No. We're based in Montreal and work with clients anywhere, in English or French, over video calls.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        {/* ---------- 1. Hero: what we do + outcome ---------- */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-copy">
            <span className="eyebrow">Software studio · Montreal</span>
            <h1 id="hero-title" className="hero-title">
              <span className="hero-line">
                <span>Breaking software</span>
              </span>
              <span className="hero-line">
                <span>barriers.</span>
              </span>
            </h1>
            <div className="hero-side">
              <p className="hero-lead">
                We design, build and launch{" "}
                <RotatingWord words={["websites", "web apps", "mobile apps", "SaaS products", "AI agents", "automations"]} />{" "}
                that win small businesses more customers and save them hours every week.
              </p>
              <div className="row-wrap">
                <Link href="/start" className="btn btn-dark btn-lg">
                  Get a free project plan <span aria-hidden="true">→</span>
                </Link>
                <a href="#services" className="btn btn-line btn-lg">
                  See what we build
                </a>
              </div>
              <ul className="trust">
                <li>Free 20-min call</li>
                <li>Fixed quote</li>
                <li>Reply in 1 business day</li>
              </ul>
            </div>
          </div>
          <div className="wrap">
            <div className="hero-photo">
              <Image
                src="https://images.unsplash.com/photo-1559070041-bd63cfe57127"
                alt="A jet flying above the clouds under a clear blue sky"
                fill
                priority
                sizes="(max-width: 1240px) 100vw, 1200px"
                className="hero-img"
              />
              <div className="float float-1" aria-hidden="true">
                <span className="float-dot green" />
                <div>
                  <b>New booking</b>
                  <small>Website · just now</small>
                </div>
              </div>
              <div className="float float-2" aria-hidden="true">
                <span className="float-dot orange" />
                <div>
                  <b>AI agent finished</b>
                  <small>Invoices sent · CRM updated</small>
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

        {/* ---------- 2. Built with ---------- */}
        <section className="marquee" aria-label="Tools we build with">
          <p className="marquee-label">Built with the same tools as the world&apos;s best software teams</p>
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

        {/* ---------- 3. Problem ---------- */}
        <section className="section section-tight" aria-labelledby="pain-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">Sound familiar?</span>
            <h2 id="pain-title" className="h2">
              Running a business is hard enough. <span className="accent">Your tech shouldn&apos;t be.</span>
            </h2>
          </Reveal>
          <ul className="wrap pains">
            {pains.map((p, i) => (
              <li key={p.title}>
                <Reveal delay={i * 90} className="pain">
                  <span className="pain-x" aria-hidden="true">
                    ×
                  </span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal className="wrap fix-line">
            <p>
              <span className="fix-check" aria-hidden="true">
                ✓
              </span>
              We fix that. One small team that designs, builds and runs your tech, so you can run your business.
            </p>
          </Reveal>
        </section>

        {/* ---------- 4. What we build ---------- */}
        <section id="services" className="section" aria-labelledby="services-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">What we build</span>
            <h2 id="services-title" className="h2">
              Everything tech, <span className="accent">under one roof.</span>
            </h2>
            <p className="muted narrow">
              From a website for your shop to AI agents that run your back office. Here&apos;s what that looks like.
            </p>
          </Reveal>
          <Reveal className="wrap">
            <Bento />
          </Reveal>
          <div className="wrap center-cta">
            <Link href="/start" className="btn btn-line">
              Not sure what you need? Get a free plan in 1 minute →
            </Link>
          </div>
        </section>

        {/* ---------- 5. Process ---------- */}
        <FlightPath />

        {/* ---------- 6. Why us ---------- */}
        <section id="why" className="section" aria-labelledby="why-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">Why work with us</span>
            <h2 id="why-title" className="h2">
              No surprises. <span className="accent">Just great work, on time.</span>
            </h2>
          </Reveal>
          <ul className="wrap promises">
            {promises.map((p, i) => (
              <li key={p.k}>
                <Reveal delay={i * 70} className="promise">
                  <span className="promise-k">{p.k}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- 7. FAQ ---------- */}
        <section id="faq" className="section section-faq" aria-labelledby="faq-title">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
          <div className="wrap faq-grid">
            <Reveal className="section-head faq-head">
              <span className="eyebrow">Questions</span>
              <h2 id="faq-title" className="h2">
                Good questions, <span className="accent">straight answers.</span>
              </h2>
              <p className="muted">
                Something else on your mind? <a href={`mailto:${site.email}`} className="text-link">Email us</a>.
              </p>
            </Reveal>
            <div className="faq-list">
              {faqs.map((f) => (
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

        {/* ---------- 8. Final CTA ---------- */}
        <section id="contact" className="cta" aria-labelledby="contact-title">
          <Image
            src="https://images.unsplash.com/photo-1529947327457-8f5cb53bc1b6"
            alt=""
            fill
            sizes="100vw"
            className="cta-img"
          />
          <Reveal className="wrap cta-inner">
            <span className="eyebrow">Ready when you are</span>
            <h2 id="contact-title" className="cta-title">
              Cleared for takeoff?
            </h2>
            <p className="cta-lead">
              Tell us about your project in about a minute. You&apos;ll get a suggested plan right away, and a real
              person replies within one business day.
            </p>
            <div className="row-wrap center-row">
              <Link href="/start" className="btn btn-dark btn-lg">
                Start your project <span aria-hidden="true">→</span>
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
            <Link href="/" className="brand" aria-label="Mach One Labs home">
              <LogoMark size={30} />
              <span>Mach One Labs</span>
            </Link>
            <p className="muted">
              A Montreal software studio breaking software barriers with websites, apps, SaaS and AI automation.
            </p>
            <Socials />
          </div>
          <nav aria-label="Services" className="footer-col">
            <h3>Services</h3>
            <a href="#services">Websites</a>
            <a href="#services">Web and mobile apps</a>
            <a href="#services">SaaS products</a>
            <a href="#services">AI agents</a>
            <a href="#services">Automation</a>
          </nav>
          <nav aria-label="Company" className="footer-col">
            <h3>Company</h3>
            <a href="#process">How we work</a>
            <a href="#why">Why us</a>
            <a href="#faq">FAQ</a>
            <Link href="/start">Start a project</Link>
          </nav>
          <div className="footer-col">
            <h3>Contact</h3>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <span className="muted">Montreal, Quebec, Canada</span>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} Mach One Labs. All rights reserved.</span>
          <span className="mono">YUL · 45.47°N 73.74°W</span>
        </div>
        <div className="footer-word" aria-hidden="true">
          MACH ONE LABS
        </div>
      </footer>
    </>
  );
}
