import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { otherLocale } from "@/i18n/config";
import type { Dict, Locale } from "@/i18n/types";
import { href } from "@/lib/routes";

/** `otherHref`: the same page in the other language (defaults to its homepage). */
export function Header({ t, lang, otherHref }: { t: Dict; lang: Locale; otherHref?: string }) {
  const other = otherLocale(lang);
  const switchTo = otherHref ?? href(other);
  const links = [
    { href: href(lang, "home", "services"), label: t.nav.services },
    { href: href(lang, "home", "process"), label: t.nav.process },
    { href: href(lang, "home", "why"), label: t.nav.why },
    { href: href(lang, "home", "faq"), label: t.nav.faq },
  ];
  return (
    <header className="site-header">
      <div className="header-bar">
        <Link href={href(lang)} className="brand" aria-label={t.nav.home}>
          <LogoMark />
          <span>Mach One Labs</span>
        </Link>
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
            {t.nav.status}
          </span>
          <a href={switchTo} className="lang-switch" hrefLang={other} aria-label={t.nav.lang}>
            <span className={lang === "en" ? "on" : ""}>EN</span>
            <span className={lang === "fr" ? "on" : ""}>FR</span>
          </a>
          <ThemeToggle label={t.nav.theme} />
          <Link href={href(lang, "start")} className="btn btn-dark btn-sm header-cta">
            {t.nav.cta}
          </Link>
          <details className="nav-mobile">
            <summary aria-label={t.nav.menu}>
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
              <a href={switchTo} hrefLang={other}>
                {t.nav.lang}
              </a>
              <Link href={href(lang, "start")} className="btn btn-dark">
                {t.nav.cta}
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
