import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StartFlow } from "@/components/StartFlow";
import { getDict, isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    title: t.meta.startTitle,
    description: t.meta.startDescription,
    alternates: {
      canonical: `/${lang}/start`,
      languages: { "en-CA": "/en/start", "fr-CA": "/fr/start", "x-default": "/en/start" },
    },
  };
}

export default async function StartPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const other = lang === "en" ? "fr" : "en";
  return (
    <div className="start-shell">
      <header className="start-top">
        <Link href={`/${lang}`} className="brand" aria-label={t.nav.home}>
          <LogoMark />
          <span>Mach One Labs</span>
        </Link>
        <div className="header-right">
          <Link href={`/${other}/start`} className="lang-switch" hrefLang={other} aria-label={t.nav.lang}>
            <span className={lang === "en" ? "on" : ""}>EN</span>
            <span className={lang === "fr" ? "on" : ""}>FR</span>
          </Link>
          <ThemeToggle label={t.nav.theme} />
          <Link href={`/${lang}`} className="start-close" aria-label={t.start.close}>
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
