"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/Logo";

const copy = {
  en: { title: "This page took a wrong turn.", body: "The link may be old or mistyped. Let’s get you back on course.", home: "Back to home", start: "Start a project" },
  fr: { title: "Cette page a pris un mauvais virage.", body: "Le lien est peut-être ancien ou mal tapé. On vous remet sur la bonne trajectoire.", home: "Retour à l’accueil", start: "Démarrer un projet" },
} as const;

export default function NotFound() {
  const lang = usePathname()?.startsWith("/fr") ? "fr" : "en";
  const t = copy[lang];
  return (
    <main id="main" className="status-page">
      <LogoMark />
      <p className="status-code">404</p>
      <h1>{t.title}</h1>
      <p>{t.body}</p>
      <div className="status-actions">
        <Link href={`/${lang}`} className="btn btn-dark btn-lg">{t.home}</Link>
        <Link href={`/${lang}/start`} className="btn btn-line btn-lg">{t.start}</Link>
      </div>
    </main>
  );
}
