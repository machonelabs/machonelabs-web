import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { Socials } from "@/components/Socials";
import { ConsentSettings } from "@/components/ConsentBanner";
import { otherLocale } from "@/i18n/config";
import type { Dict, Locale } from "@/i18n/types";
import { href } from "@/lib/routes";
import { FOOTER_SERVICE_ORDER, serviceHref } from "@/lib/services";
import { site } from "@/lib/site";

/** Site footer, shared by the homepage finale and the service pages. */
export function SiteFooter({ t, lang, otherHref }: { t: Dict; lang: Locale; otherHref?: string }) {
  const other = otherLocale(lang);
  const home = href(lang);
  return (
    <footer className="footer" role="contentinfo">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Link href={home} className="brand" aria-label={t.nav.home}>
            <LogoMark size={30} />
            <span>Mach One Labs</span>
          </Link>
          <p className="muted">{t.footer.tagline}</p>
          <Socials label={t.footer.social} />
        </div>
        <nav aria-label={t.footer.services} className="footer-col">
          <h2>
            <Link href={href(lang, "services")}>{t.footer.services}</Link>
          </h2>
          {t.footer.serviceLinks.map((s, i) => (
            <Link key={s} href={serviceHref(lang, FOOTER_SERVICE_ORDER[i])}>
              {s}
            </Link>
          ))}
        </nav>
        <nav aria-label={t.footer.company} className="footer-col">
          <h2>{t.footer.company}</h2>
          <a href={`${home}#process`}>{t.nav.process}</a>
          <a href={`${home}#why`}>{t.nav.why}</a>
          <a href={`${home}#faq`}>{t.nav.faq}</a>
          <Link href={href(lang, "blog")}>Blog</Link>
          {/* Our own product. A followed link from this domain helps it rank for its name. */}
          <a href="https://sidebysidebooth.machonelabs.com/">Side by Side Booth</a>
          <Link href={href(lang, "start")}>{t.nav.cta}</Link>
        </nav>
        <div className="footer-col">
          <h2>{t.footer.contact}</h2>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span className="muted">{t.footer.location}</span>
          <a href={otherHref ?? href(other)} hrefLang={other}>
            {t.nav.lang}
          </a>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>
          © {new Date().getFullYear()} Mach One Labs. {t.footer.rights}
        </span>
        <span className="footer-legal">
          <Link href={href(lang, "privacy")}>{t.consent.privacy}</Link>
          <ConsentSettings label={t.consent.settings} />
        </span>
        <span className="mono">YUL · 45.47°N 73.74°W</span>
      </div>
    </footer>
  );
}
