import { LogoMark } from "@/components/Logo";

const links = [
  { href: "#services", label: "Services" },
  { href: "#process", label: "Process" },
  { href: "#plan", label: "Plan" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="site-header">
      <div className="glass header-bar">
        <a href="#home" className="brand" aria-label="Mach 1 Labs home">
          <LogoMark />
          <span>Mach 1 Labs</span>
        </a>
        <nav aria-label="Main" className="nav-desktop">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#plan" className="btn btn-light btn-sm header-cta">
          Talk to us
        </a>
        <details className="nav-mobile">
          <summary aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </summary>
          <nav aria-label="Mobile" className="glass nav-mobile-panel">
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
            <a href="#plan" className="btn btn-light">
              Talk to us
            </a>
          </nav>
        </details>
      </div>
    </header>
  );
}
