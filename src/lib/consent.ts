/**
 * Cookie consent (Quebec Law 25 / Google Consent Mode v2).
 * The visitor's choice lives in a first-party cookie; analytics stays off until they accept.
 */
export const CONSENT_COOKIE = "mol_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365; // one year
export type Consent = "granted" | "denied";

/** Inline, before Google Tag Manager loads: default everything to denied unless the cookie says granted. */
export const consentScript = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}(function(){var g=/(?:^|; )${CONSENT_COOKIE}=granted/.test(document.cookie)?"granted":"denied";gtag("consent","default",{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:g,functionality_storage:"granted",security_storage:"granted",wait_for_update:500});gtag("set","ads_data_redaction",g==="denied");})();gtag("js",new Date());`;

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(granted|denied)`));
  return (m?.[1] as Consent | undefined) ?? null;
}

export function saveConsent(value: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${value}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
  const w = window as unknown as { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  const gtag = w.gtag ?? ((...a: unknown[]) => w.dataLayer!.push(a));
  gtag("consent", "update", {
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
    analytics_storage: value,
  });
  w.dataLayer.push({ event: "consent_update", consent: value });
}

/** Ask the banner to open again (footer "Cookie settings"). */
export const openConsent = () => window.dispatchEvent(new Event("consent:open"));
