"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const copy = {
  en: { title: "Something went wrong on our side.", body: "Please try again. If it keeps happening, email support@machonelabs.com.", retry: "Try again" },
  fr: { title: "Un problème est survenu de notre côté.", body: "Veuillez réessayer. Si ça persiste, écrivez à support@machonelabs.com.", retry: "Réessayer" },
} as const;

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const lang = usePathname()?.startsWith("/fr") ? "fr" : "en";
  const t = copy[lang];
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="main" className="status-page" role="alert">
      <h1>{t.title}</h1>
      <p>{t.body}</p>
      <div className="status-actions">
        <button type="button" onClick={reset} className="btn btn-dark btn-lg">{t.retry}</button>
      </div>
    </main>
  );
}
