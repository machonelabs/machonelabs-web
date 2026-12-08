import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

const links = [
  { href: "/#services", label: "Services" },
  { href: "/#process", label: "Process" },
  { href: "/#why", label: "Why us" },
  { href: "/#faq", label: "FAQ" },
];

export function Header() {
  return (
    <header className="site-header">
      <div className="header-bar">
        <a href="/#top" className="brand" aria-label="Mach One Labs home">
          <LogoMark />
          <span>Mach One Labs</span>
        </a>
        <nav aria-label="Main" className="nav-desktop">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="header-right">
          <span className="status">
            <i aria-hidden="true" />
            Taking new projects
          </span>
          <ThemeToggle />
          <a href="/start" className="btn btn-dark btn-sm header-cta">
            Start a project
          </a>
          <details className="nav-mobile">
            <summary aria-label="Open menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <nav aria-label="Mobile" className="nav-mobile-panel">
              {links.map((l) => (
                <a key={l.href} href={l.href}>
                  {l.label}
                </a>
              ))}
              <a href="/start" className="btn btn-dark">
                Start a project
              </a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
