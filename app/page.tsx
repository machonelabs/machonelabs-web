import { Header } from "@/components/Header";
import { Scene } from "@/components/Scene";
import { Planner } from "@/components/Planner";
import { Reveal } from "@/components/Reveal";
import { Socials } from "@/components/Socials";
import { Motion } from "@/components/Motion";
import { site } from "@/lib/site";

const services = [
  { title: "Websites", text: "Fast, good-looking sites for any kind of small business." },
  { title: "Web and mobile apps", text: "Booking, ordering, portals and custom tools." },
  { title: "SaaS products", text: "Focused software with simple monthly pricing." },
  { title: "Agentic workflows", text: "AI agents that handle multi-step tasks, with you in control." },
  { title: "Automation", text: "Connect your apps and stop doing tasks by hand." },
  { title: "And more", text: "Cloud, integrations, dashboards. If it's tech, ask us." },
];

const steps = [
  { n: "Step 1", title: "Design", text: "A free call, then a clear plan and designs you can see before we write code." },
  { n: "Step 2", title: "Build", text: "Front end, back end, cloud and AI, all in-house. You see progress every week." },
  { n: "Step 3", title: "Test", text: "We test on real devices and real use cases, so launch day is calm." },
  { n: "Step 4", title: "Ship", text: "We launch it, show you how it works and keep improving it." },
];

const flow = [
  { tag: "When", text: "A customer books on your website" },
  { tag: "Then", text: "Add them to your calendar and CRM" },
  { tag: "Then", text: "Send a friendly confirmation and reminder" },
  { tag: "Then", text: "Ask for a review after the visit" },
];

export default function Home() {
  return (
    <>
      <Scene />
      <Motion />
      <Header />
      <main>
        <section id="home" className="panel panel-hero" aria-labelledby="hero-title">
          <div className="wrap center stack-lg">
            <Reveal>
              <span className="pill">● Software studio · Montreal</span>
            </Reveal>
            <h1 id="hero-title" className="serif hero-title">
              <span className="hero-line">
                <span>Breaking software</span>
              </span>
              <span className="hero-line">
                <span>barriers.</span>
              </span>
            </h1>
            <Reveal delay={160}>
              <p className="lead">
                We design, build, test and ship SaaS products, websites, apps and AI agent workflows for small
                businesses of every kind.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div className="row-wrap center-row">
                <a href="#plan" className="btn btn-light btn-lg">
                  Plan your project
                </a>
                <a href="#services" className="btn btn-glass btn-lg">
                  See what we build
                </a>
              </div>
            </Reveal>
          </div>
          <a href="#services" className="scroll-cue" aria-label="Scroll to services">
            <span />
          </a>
        </section>

        <section id="services" className="panel panel-glass" aria-labelledby="services-title">
          <Reveal className="wrap center stack-sm">
            <span className="pill">● What we build</span>
            <h2 id="services-title" className="serif h2">
              Everything tech, under one roof.
            </h2>
          </Reveal>
          <div className="wrap split">
            <Reveal className="flow-card glass-warm">
              <span className="mono-label">● Example workflow</span>
              {flow.map((f, i) => (
                <div className="flow-row" key={i}>
                  <span className="flow-tag">{f.tag}</span>
                  {f.text}
                </div>
              ))}
            </Reveal>
            <ul className="services">
              {services.map((s, i) => (
                <li key={s.title}>
                  <Reveal delay={i * 60}>
                    <div className="service">
                      <span aria-hidden="true" className="star">✳</span>
                      <div>
                        <h3 className="serif h3">{s.title}</h3>
                        <p>{s.text}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="process" className="panel panel-glass panel-sunset" aria-labelledby="process-title">
          <Reveal className="wrap process-head">
            <div className="stack-sm">
              <span className="pill pill-left">● How we work</span>
              <h2 id="process-title" className="serif h2">
                Design. Build. Test. Ship.
              </h2>
            </div>
            <p className="muted narrow">One small team does it all. You always talk to the people building your project.</p>
          </Reveal>
          <Reveal className="wrap">
            <div className="process-line" aria-hidden="true" />
          </Reveal>
          <ol className="wrap steps">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 90}>
                  <span className="step-tag">{s.n}</span>
                  <h3 className="h3-sans">{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section id="plan" className="panel panel-glass panel-forest" aria-labelledby="plan-title">
          <div className="wrap plan-grid">
            <Reveal className="stack-sm plan-intro">
              <span className="pill pill-left">● Plan your project</span>
              <h2 id="plan-title" className="serif h2">
                Tell us what you&apos;re building.
              </h2>
              <p className="muted">
                Four quick questions. We&apos;ll suggest where to start, and you can book a free call if it sounds
                right.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <Planner />
            </Reveal>
          </div>
        </section>

        <section id="contact" className="panel panel-glass panel-contact" aria-labelledby="contact-title">
          <Reveal className="wrap center stack-md">
            <span className="pill">● Ready when you are</span>
            <h2 id="contact-title" className="serif h2 h2-xl">
              Cleared for takeoff?
            </h2>
            <p className="lead small-lead">
              Book a free 20-minute call, or send us an email. We reply within one business day.
            </p>
            <div className="row-wrap center-row">
              <a href={site.bookingUrl} className="btn btn-light btn-lg">
                Book a free call
              </a>
              <a href={`mailto:${site.email}`} className="btn btn-glass btn-lg">
                {site.email}
              </a>
            </div>
          </Reveal>
          <footer className="wrap glass site-footer">
            <div className="footer-brand">
              <strong>Mach 1 Labs</strong>
              <span>© {new Date().getFullYear()} · Montreal, QC</span>
            </div>
            <Socials />
            <a href={`mailto:${site.email}`} className="footer-mail">
              {site.email}
            </a>
          </footer>
        </section>
      </main>
    </>
  );
}
