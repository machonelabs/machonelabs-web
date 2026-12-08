import { Header } from "@/components/Header";
import Image from "next/image";
import { RotatingWord } from "@/components/RotatingWord";
import { Bento } from "@/components/Bento";
import { FlightPath } from "@/components/FlightPath";
import { Planner } from "@/components/Planner";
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

const promises = [
  { k: "01", title: "A clear quote first", text: "You get a written plan, timeline and fixed price before any work starts. No surprises." },
  { k: "02", title: "A demo every week", text: "A live preview link from week one, so you see real progress, not status reports." },
  { k: "03", title: "You own everything", text: "Code, design files, accounts and domains are yours. No lock-in, ever." },
  { k: "04", title: "Talk to the builder", text: "No account managers in between. You speak directly with the developer." },
  { k: "05", title: "Fast by default", text: "Modern stack, tuned for speed and search, and great on every phone." },
  { k: "06", title: "Here after launch", text: "Fixes, updates and new features when you need them. Reply within one business day." },
];

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        {/* ---------- Hero ---------- */}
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
                We design, build, test and ship{" "}
                <RotatingWord words={["websites", "web apps", "mobile apps", "SaaS products", "AI agents", "automations"]} />{" "}
                for small businesses of every kind.
              </p>
              <div className="row-wrap">
                <a href="#plan" className="btn btn-dark btn-lg">
                  Start your project <span aria-hidden="true">→</span>
                </a>
                <a href="#services" className="btn btn-line btn-lg">
                  See what we build
                </a>
              </div>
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
                <span>SPD <b>M 1.0</b></span>
                <span>ALT <b>FL350</b></span>
                <span>ORIGIN <b>YUL</b></span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Stack marquee ---------- */}
        <section className="marquee" aria-label="Tools we build with">
          <p className="marquee-label">Built with the tools the best teams use</p>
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

        {/* ---------- What we build ---------- */}
        <section id="services" className="section" aria-labelledby="services-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">What we build</span>
            <h2 id="services-title" className="h2">
              Everything tech, <span className="accent">under one roof.</span>
            </h2>
            <p className="muted narrow">
              From a fast website for your shop to AI agents that run your back office. Here is what that looks like.
            </p>
          </Reveal>
          <Reveal className="wrap">
            <Bento />
          </Reveal>
          <div className="wrap center-cta">
            <a href="#plan" className="btn btn-line">
              Not sure what you need? Answer 4 quick questions →
            </a>
          </div>
        </section>

        {/* ---------- Process ---------- */}
        <FlightPath />

        {/* ---------- Why us ---------- */}
        <section id="why" className="section" aria-labelledby="why-title">
          <Reveal className="wrap section-head">
            <span className="eyebrow">Why work with us</span>
            <h2 id="why-title" className="h2">
              Built with care. <span className="accent">Delivered with confidence.</span>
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

        {/* ---------- Planner ---------- */}
        <section id="plan" className="section section-plan" aria-labelledby="plan-title">
          <div className="wrap plan-grid">
            <Reveal className="plan-intro">
              <span className="eyebrow">Start a project</span>
              <h2 id="plan-title" className="h2">
                Tell us what you&apos;re <span className="accent">building.</span>
              </h2>
              <p className="muted">
                Four quick questions. You&apos;ll get a suggested starting point right away, and you can book a free
                20-minute call if it sounds right.
              </p>
              <ul className="plan-points">
                <li>Takes about a minute</li>
                <li>No sign-up, no spam</li>
                <li>Reply within one business day</li>
              </ul>
            </Reveal>
            <Reveal delay={120} className="plan-box">
              <Planner />
            </Reveal>
          </div>
        </section>

        {/* ---------- Final CTA ---------- */}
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
            <p className="cta-lead">Book a free 20-minute call, or send us an email. We reply within one business day.</p>
            <div className="row-wrap center-row">
              <a href={site.bookingUrl} className="btn btn-dark btn-lg">
                Book a free call
              </a>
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
            <a href="#top" className="brand" aria-label="Mach One Labs home">
              <LogoMark size={30} />
              <span>Mach One Labs</span>
            </a>
            <p className="muted">Breaking software barriers with AI-powered SaaS, websites, apps and automation.</p>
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
            <a href="#plan">Start a project</a>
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
