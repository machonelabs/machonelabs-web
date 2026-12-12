import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono } from "next/font/google";
import { site } from "@/lib/site";
import { hasLocale, locales, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { alternatesFor, absolute, href } from "@/lib/routes";
import { PreferenceSync } from "@/components/PreferenceSync";
import { pagedScript } from "@/lib/paged";
import { consentScript } from "@/lib/consent";
import { ConsentBanner } from "@/components/ConsentBanner";
import "../globals.css";

// Google Tag Manager runs on the production site only (not previews or local dev).
const GTM_ID = process.env.VERCEL_ENV === "production" ? "GTM-5CWMWX87" : null;
const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
// Page counter: tall, boxy digits with a slashed zero (OpenType "zero").

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s | ${site.name}` },
    description: t.meta.description,
    applicationName: site.name,
    keywords: [
      "Mach One Labs",
      "software studio Montreal",
      "studio logiciel Montréal",
      "web design Montreal",
      "conception de site web Montréal",
      "small business website",
      "web app development",
      "mobile app development",
      "SaaS development",
      "AI agents",
      "business automation",
    ],
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    alternates: alternatesFor(lang),
    openGraph: {
      type: "website",
      url: absolute(href(lang)),
      siteName: site.name,
      title: t.meta.title,
      description: t.meta.description,
      locale: localeTags[lang].og,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => localeTags[l].og),
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    category: "technology",
    // Search Console "HTML tag" verification, if you use it: set GOOGLE_SITE_VERIFICATION in Vercel.
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBFBF9" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0D12" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);

  const org = `${site.url}/#organization`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": org,
        name: site.name,
        url: site.url,
        logo: { "@type": "ImageObject", url: `${site.url}/logo.png` },
        image: `${site.url}/opengraph-image.png`,
        email: site.email,
        slogan: site.tagline,
        description: t.meta.description,
        areaServed: [
          { "@type": "City", name: "Montreal" },
          { "@type": "AdministrativeArea", name: "Quebec" },
          { "@type": "Country", name: "Canada" },
        ],
        availableLanguage: ["English", "French"],
        knowsAbout: ["Web design", "Web development", "Mobile app development", "SaaS development", "AI agents", "Business automation"],
        address: { "@type": "PostalAddress", addressLocality: "Montreal", addressRegion: "QC", addressCountry: "CA" },
        sameAs: site.socials.filter((s) => s.href.startsWith("http")).map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: `${site.url}/`,
        name: site.name,
        alternateName: ["MachOneLabs", "machonelabs", "machonelabs.com"],
        inLanguage: ["en-CA", "fr-CA"],
        publisher: { "@id": org },
      },
    ],
  };

  return (
    <html lang={localeTags[lang].hreflang} className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {GTM_ID && (
          <>
            {/* Consent Mode defaults (denied until the visitor accepts), then Google Tag Manager */}
            <script dangerouslySetInnerHTML={{ __html: consentScript }} />
            <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
          </>
        )}
        <script dangerouslySetInnerHTML={{ __html: themeScript + pagedScript }} />
      </head>
      <body>
        <div className="glass-bg" aria-hidden="true" />
        <PreferenceSync locale={lang} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
        <ConsentBanner t={t.consent} privacyHref={href(lang, "privacy")} />
      </body>
    </html>
  );
}
