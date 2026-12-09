import type { Locale } from "@/i18n/config";

/**
 * Privacy policy (Quebec Law 25 / PIPEDA), in the same "## heading / - list / paragraph"
 * blocks the blog uses. Update UPDATED when the text changes.
 */
export const UPDATED = "2026-12-09";

const en = {
  title: "Privacy policy",
  description: "How Mach One Labs collects, uses and protects personal information on machonelabs.com, and how to exercise your rights under Quebec's Law 25.",
  lead: "This policy explains what personal information we collect through machonelabs.com, why, and the choices and rights you have.",
  updated: "Last updated",
  body: [
    "## Who we are",
    "Mach One Labs is a software studio based in Montreal, Quebec, Canada. In this policy, \"we\" and \"us\" mean Mach One Labs.",
    "## Person in charge of personal information",
    "The person in charge of the protection of personal information at Mach One Labs can be reached at [sales@machonelabs.com](mailto:sales@machonelabs.com?subject=Privacy) (subject: Privacy). Write to this address for any question, request or complaint about your personal information.",
    "## What we collect",
    "- Information you send us: when you email us or use the project form (which opens your own email app), we receive your name, email address and what you choose to tell us about your project.\n- Analytics, only if you accept cookies: pages visited, approximate location (city or region), device and browser type, and how you arrived on the site, collected by Google Analytics through Google Tag Manager.\n- Preferences stored on your device: your language, light or dark theme, the aircraft you picked on the home page, and your cookie choice.",
    "We do not sell personal information, and we do not use it for advertising profiles.",
    "## Why we use it",
    "- To answer your messages, prepare quotes and deliver the work you ask for.\n- To understand how the site is used and improve it (analytics, only with your consent).\n- To remember your preferences on this device.",
    "## Cookies and similar technologies",
    "- mol_consent (first party, 1 year): remembers whether you accepted or refused analytics cookies.\n- NEXT_LOCALE (first party): remembers your language.\n- _ga and _ga_* (Google Analytics, up to 2 years): distinguish visitors and sessions. Set only if you click Accept.\n- Local storage (on your device only): theme and aircraft choice. Never sent to us.",
    "Analytics cookies stay off until you accept them. You can change your choice at any time with the \"Cookie settings\" link at the bottom of every page, or by deleting cookies in your browser.",
    "## Service providers and transfers outside Quebec",
    "We use a few service providers to run the site. They may process information outside Quebec, including in the United States:",
    "- Vercel (website hosting and delivery).\n- Cloudflare (domain name system).\n- Google (Google Tag Manager and Google Analytics, only with your consent).\n- Our email provider, for messages you send us.",
    "Before using a provider, we assess whether it protects personal information adequately, and we only share what the service needs.",
    "## How long we keep it",
    "We keep project emails and related documents as long as needed to answer you and deliver the work, and then as long as required for legal, accounting and tax purposes. Analytics data is kept for the retention period set in Google Analytics (14 months). We delete or anonymize information when it is no longer needed.",
    "## How we protect it",
    "We limit access to the people who need it, use secure (HTTPS) connections and reputable providers, and protect our accounts with strong passwords and two-factor authentication. If a confidentiality incident presents a risk of serious injury, we will notify you and the Commission d'accès à l'information du Québec as the law requires.",
    "## Your rights",
    "- Access the personal information we hold about you, and get a copy.\n- Correct information that is inaccurate or incomplete.\n- Withdraw your consent, for example to analytics cookies.\n- Ask that your information be deleted, or that it stop being disseminated.\n- Receive your information in a structured, commonly used technological format.",
    "To exercise a right, write to [sales@machonelabs.com](mailto:sales@machonelabs.com?subject=Privacy). We answer within 30 days. If you are not satisfied with our answer, you may contact the Commission d'accès à l'information du Québec.",
    "## Changes to this policy",
    "We will update this page when our practices change and change the date at the top. Significant changes will be announced on the site.",
  ],
};

const fr: typeof en = {
  title: "Politique de confidentialité",
  description: "Comment Mach One Labs recueille, utilise et protège les renseignements personnels sur machonelabs.com, et comment exercer vos droits en vertu de la Loi 25 du Québec.",
  lead: "Cette politique explique quels renseignements personnels nous recueillons par machonelabs.com, pourquoi, ainsi que vos choix et vos droits.",
  updated: "Dernière mise à jour",
  body: [
    "## Qui nous sommes",
    "Mach One Labs est un studio logiciel établi à Montréal, au Québec (Canada). Dans cette politique, « nous » désigne Mach One Labs.",
    "## Responsable de la protection des renseignements personnels",
    "La personne responsable de la protection des renseignements personnels chez Mach One Labs peut être jointe à [sales@machonelabs.com](mailto:sales@machonelabs.com?subject=Confidentialit%C3%A9) (objet : Confidentialité). Écrivez à cette adresse pour toute question, demande ou plainte au sujet de vos renseignements personnels.",
    "## Ce que nous recueillons",
    "- Les renseignements que vous nous envoyez : lorsque vous nous écrivez ou utilisez le formulaire de projet (qui ouvre votre propre logiciel de courriel), nous recevons votre nom, votre adresse courriel et ce que vous choisissez de nous dire sur votre projet.\n- Des statistiques, seulement si vous acceptez les témoins : pages visitées, emplacement approximatif (ville ou région), type d'appareil et de navigateur, et la façon dont vous êtes arrivé sur le site, recueillis par Google Analytics au moyen de Google Tag Manager.\n- Des préférences conservées sur votre appareil : votre langue, le thème clair ou sombre, l'appareil choisi sur la page d'accueil et votre choix concernant les témoins.",
    "Nous ne vendons pas de renseignements personnels et ne les utilisons pas pour créer des profils publicitaires.",
    "## Pourquoi nous les utilisons",
    "- Pour répondre à vos messages, préparer des soumissions et réaliser le travail demandé.\n- Pour comprendre comment le site est utilisé et l'améliorer (statistiques, seulement avec votre consentement).\n- Pour mémoriser vos préférences sur cet appareil.",
    "## Témoins (cookies) et technologies semblables",
    "- mol_consent (interne, 1 an) : mémorise si vous avez accepté ou refusé les témoins d'analyse.\n- NEXT_LOCALE (interne) : mémorise votre langue.\n- _ga et _ga_* (Google Analytics, jusqu'à 2 ans) : distinguent les visiteurs et les sessions. Déposés seulement si vous cliquez sur Accepter.\n- Stockage local (sur votre appareil seulement) : thème et choix d'appareil. Jamais transmis.",
    "Les témoins d'analyse restent désactivés tant que vous ne les acceptez pas. Vous pouvez changer votre choix en tout temps avec le lien « Paramètres des témoins » au bas de chaque page, ou en supprimant les témoins dans votre navigateur.",
    "## Fournisseurs de services et communication hors du Québec",
    "Nous faisons appel à quelques fournisseurs pour faire fonctionner le site. Ils peuvent traiter des renseignements à l'extérieur du Québec, notamment aux États-Unis :",
    "- Vercel (hébergement et diffusion du site).\n- Cloudflare (système de noms de domaine).\n- Google (Google Tag Manager et Google Analytics, seulement avec votre consentement).\n- Notre fournisseur de courriel, pour les messages que vous nous envoyez.",
    "Avant de faire appel à un fournisseur, nous évaluons s'il protège adéquatement les renseignements personnels, et nous ne communiquons que ce dont le service a besoin.",
    "## Durée de conservation",
    "Nous conservons les courriels et documents de projet aussi longtemps que nécessaire pour vous répondre et réaliser le travail, puis aussi longtemps que l'exigent nos obligations légales, comptables et fiscales. Les données statistiques sont conservées selon la durée fixée dans Google Analytics (14 mois). Nous détruisons ou anonymisons les renseignements lorsqu'ils ne sont plus nécessaires.",
    "## Comment nous les protégeons",
    "Nous limitons l'accès aux personnes qui en ont besoin, utilisons des connexions sécurisées (HTTPS) et des fournisseurs reconnus, et protégeons nos comptes par des mots de passe robustes et l'authentification à deux facteurs. Si un incident de confidentialité présente un risque de préjudice sérieux, nous vous en aviserons, ainsi que la Commission d'accès à l'information du Québec, comme l'exige la loi.",
    "## Vos droits",
    "- Accéder aux renseignements personnels que nous détenons sur vous et en obtenir une copie.\n- Faire corriger des renseignements inexacts ou incomplets.\n- Retirer votre consentement, par exemple aux témoins d'analyse.\n- Demander la suppression de vos renseignements ou la cessation de leur diffusion.\n- Recevoir vos renseignements dans un format technologique structuré et couramment utilisé.",
    "Pour exercer un droit, écrivez à [sales@machonelabs.com](mailto:sales@machonelabs.com?subject=Confidentialit%C3%A9). Nous répondons dans un délai de 30 jours. Si vous n'êtes pas satisfait de notre réponse, vous pouvez vous adresser à la Commission d'accès à l'information du Québec.",
    "## Modifications",
    "Nous mettrons cette page à jour lorsque nos pratiques changeront et modifierons la date indiquée en haut. Les changements importants seront annoncés sur le site.",
  ],
};

export const privacy: Record<Locale, typeof en> = { en, fr };
