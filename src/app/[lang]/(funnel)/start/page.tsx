import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { hasLocale, otherLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { alternatesFor, href } from "@/lib/routes";
import { StartFlow } from "./_components/StartFlow";

export async function generateMetadata({ params }: PageProps<"/[lang]/start">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.startTitle,
    description: t.meta.startDescription,
    alternates: alternatesFor(lang, "start"),
    // A form step, not a landing page: keep it out of search results so the homepage represents the brand.
    robots: { index: false, follow: true },
  };
}

export default async function StartPage({ params }: PageProps<"/[lang]/start">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const other = otherLocale(lang);
  return (
    <div className="start-shell">
      <header className="start-top">
        <Link href={href(lang)} className="brand" aria-label={t.nav.home}>
          <LogoMark />
          <span>Mach One Labs</span>
        </Link>
        <div className="header-right">
          <a href={href(other, "start")} className="lang-switch" hrefLang={other} aria-label={t.nav.lang}>
            <span className={lang === "en" ? "on" : ""}>EN</span>
            <span className={lang === "fr" ? "on" : ""}>FR</span>
          </a>
          <ThemeToggle label={t.nav.theme} />
          <Link href={href(lang)} className="start-close" aria-label={t.start.close}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Link>
        </div>
      </header>
      <main id="main">
        <StartFlow t={t.start} />
      </main>
    </div>
  );
}
