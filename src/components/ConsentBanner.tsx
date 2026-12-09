"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { openConsent, readConsent, saveConsent, type Consent } from "@/lib/consent";

type T = {
  title: string;
  text: string;
  accept: string;
  reject: string;
  settings: string;
  more: string;
  less: string;
  privacy: string;
  details: readonly string[];
};

/** Opt-in cookie banner: nothing is measured until the visitor accepts; refusing is one click too. */
export function ConsentBanner({ t, privacyHref }: { t: T; privacyHref: string }) {
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  useEffect(() => {
    if (!readConsent()) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener("consent:open", reopen);
    return () => window.removeEventListener("consent:open", reopen);
  }, []);
  const choose = (v: Consent) => {
    saveConsent(v);
    setOpen(false);
  };
  if (!open) return null;
  return (
    <section className="consent glass" role="dialog" aria-modal="false" aria-labelledby="consent-title" aria-describedby="consent-text">
      <h2 id="consent-title">{t.title}</h2>
      <p id="consent-text">{t.text}</p>
      {more && (
        <ul id="consent-details" className="consent-details">
          {t.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      <p className="consent-links">
        <button type="button" className="consent-link" aria-expanded={more} aria-controls="consent-details" onClick={() => setMore((m) => !m)}>
          {more ? t.less : t.more}
        </button>
        <Link href={privacyHref} className="consent-link">
          {t.privacy}
        </Link>
      </p>
      <div className="consent-actions">
        <button type="button" className="btn btn-line btn-sm" onClick={() => choose("denied")}>
          {t.reject}
        </button>
        <button type="button" className="btn btn-dark btn-sm" onClick={() => choose("granted")}>
          {t.accept}
        </button>
      </div>
    </section>
  );
}

/** Footer link that reopens the banner so visitors can change their mind. */
export function ConsentSettings({ label }: { label: string }) {
  return (
    <button type="button" className="consent-link" onClick={openConsent}>
      {label}
    </button>
  );
}
