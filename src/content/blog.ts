import type { Locale } from "@/i18n/config";

/**
 * Blog articles, written to answer what small-business owners search for.
 * Blocks: "## " heading, "- " bullet list (lines joined with \n), anything else a paragraph.
 * Inline links: [text](/en/services/...).
 * `pair` links the English and French versions of the same article (hreflang).
 */
export type Post = {
  pair: string;
  slug: string;
  title: string;
  description: string;
  date: string; // ISO date
  readMinutes: number;
  body: string[];
};

const en: Post[] = [
  {
    pair: "website-cost",
    slug: "how-much-does-a-website-cost-small-business",
    title: "How much does a website cost for a small business?",
    description:
      "What actually drives the price of a small-business website, which questions to ask before you hire anyone, and how to get a fixed price instead of a surprise invoice.",
    date: "2026-12-09",
    readMinutes: 5,
    body: [
      "It's the first question almost every business owner asks, and the honest answer is: it depends on what the site needs to do. Two websites that look similar can take very different amounts of work. Here's what actually drives the price, so you can compare quotes properly.",
      "## What drives the price",
      "- Number of pages and how different they are from each other. Ten pages built from the same layout cost less than five pages that each need their own design.\n- Custom design versus a template. A design made for your business takes longer, but it fits your brand and your customers.\n- Features: online booking, payments, a shop, client accounts, forms connected to your CRM. Each one is real work to build and test.\n- Languages. A properly bilingual site in English and French means every page, menu and message exists twice, and each language gets its own pages so both can rank on Google.\n- Content. Writing the text and preparing photos is often underestimated. Decide early who does it.\n- Speed and search basics: fast loading on phones, page titles, descriptions, structured data and a sitemap. They should be included, not sold as extras.",
      "## Costs people forget",
      "- The domain name and hosting, paid every year.\n- Changes after launch: new pages, updated prices, seasonal offers.\n- Tools the site connects to, such as booking or email software, which often have their own monthly plans.",
      "## Questions to ask before you hire anyone",
      "- Will I get a written, fixed price before work starts, or an hourly estimate?\n- Will I own the code, the design, the domain and the accounts?\n- Can I see progress along the way, or only at the end?\n- Who will I actually talk to: the person building the site, or an account manager?\n- What happens after launch if something breaks or I need a change?",
      "## How we price websites",
      "We don't guess on the first call. After a free 20-minute conversation about your goals, you get a written plan with the scope, timeline and a fixed price, before any work starts. You see live previews while we build, and everything we make is yours. See what's included on our [website design page](/en/services/website-design-montreal), or [start your project](/en/start) and get a suggested plan in about a minute.",
    ],
  },
  {
    pair: "website-or-app",
    slug: "website-or-app-for-small-business",
    title: "Website or app: what does your small business actually need?",
    description:
      "A plain-language guide to choosing between a website, a web app and a mobile app for a small business, with the questions that decide it.",
    date: "2026-12-09",
    readMinutes: 4,
    body: [
      "Many owners come to us asking for an app when a good website would do the job, and others try to squeeze app features into a website that was never meant for them. Here's how to tell which one you need.",
      "## A website is for being found and chosen",
      "If your goal is for new customers to find you on Google, understand what you offer and get in touch or book, you need a website. It should load fast on a phone, explain your services clearly and make the next step obvious: call, book, request a quote. Most small businesses should start here.",
      "## A web app is for doing work",
      "If people need to log in and do something repeatedly, such as manage bookings, place orders, track jobs or see their invoices, that's an app. A web app runs in the browser on any device, needs no app-store approval and is usually the most cost-effective way to build it.",
      "## A mobile app is for daily, on-the-go use",
      "Choose a mobile app when customers will use it often and it benefits from the phone itself: notifications, the camera, location, or working offline. It costs more to build and maintain because it has to work on both iPhone and Android and go through the app stores.",
      "## Questions that decide it",
      "- Will people use it once to learn about you, or many times to get something done?\n- Do they need an account?\n- Do you need notifications, the camera or offline use?\n- Is the main goal more customers, or saving your team time?",
      "## Often the answer is both, in stages",
      "A common path is a strong website first, then a web app for the work that's eating your team's time, then a mobile app only if customers clearly want one. We build all three, so we can recommend the stage that makes sense now. Read more about [websites](/en/services/website-design-montreal) and [web and mobile apps](/en/services/app-development-montreal), or [tell us about your project](/en/start).",
    ],
  },
];

const fr: Post[] = [
  {
    pair: "website-cost",
    slug: "combien-coute-un-site-web-pme",
    title: "Combien coûte un site web pour une PME?",
    description:
      "Ce qui détermine vraiment le prix d'un site web pour une petite entreprise, les questions à poser avant d'embaucher, et comment obtenir un prix fixe plutôt qu'une facture surprise.",
    date: "2026-12-09",
    readMinutes: 5,
    body: [
      "C'est la première question de presque tous les entrepreneurs, et la réponse honnête est : ça dépend de ce que le site doit faire. Deux sites qui se ressemblent peuvent demander des quantités de travail très différentes. Voici ce qui détermine vraiment le prix, pour comparer les soumissions correctement.",
      "## Ce qui détermine le prix",
      "- Le nombre de pages et leurs différences. Dix pages construites sur la même mise en page coûtent moins que cinq pages qui ont chacune leur propre design.\n- Un design sur mesure ou un gabarit. Un design pensé pour votre entreprise prend plus de temps, mais il colle à votre marque et à vos clients.\n- Les fonctionnalités : réservation en ligne, paiements, boutique, comptes clients, formulaires reliés à votre CRM. Chacune demande du vrai travail de développement et de tests.\n- Les langues. Un site vraiment bilingue français-anglais signifie que chaque page, menu et message existe deux fois, et que chaque langue a ses propres pages pour être bien référencée.\n- Le contenu. La rédaction des textes et la préparation des photos sont souvent sous-estimées. Décidez tôt qui s'en charge.\n- La vitesse et les bases du référencement : chargement rapide sur mobile, titres, descriptions, données structurées et plan du site. Ils devraient être inclus, pas vendus en option.",
      "## Les coûts qu'on oublie",
      "- Le nom de domaine et l'hébergement, payés chaque année.\n- Les changements après le lancement : nouvelles pages, prix à jour, offres saisonnières.\n- Les outils reliés au site, comme un logiciel de réservation ou d'infolettre, qui ont souvent leur propre abonnement.",
      "## Les questions à poser avant d'embaucher",
      "- Vais-je recevoir un prix fixe écrit avant le début, ou une estimation à l'heure?\n- Le code, le design, le domaine et les comptes m'appartiendront-ils?\n- Pourrai-je voir l'avancement en cours de route, ou seulement à la fin?\n- À qui vais-je parler : à la personne qui construit le site, ou à un chargé de compte?\n- Que se passe-t-il après le lancement si quelque chose brise ou si j'ai besoin d'un changement?",
      "## Comment nous établissons le prix d'un site",
      "Nous ne devinons pas au premier appel. Après une conversation gratuite de 20 minutes sur vos objectifs, vous recevez un plan écrit avec la portée, l'échéancier et un prix fixe, avant que le travail commence. Vous voyez des aperçus en direct pendant le développement, et tout ce que nous créons vous appartient. Voyez ce qui est inclus sur notre [page de création de site web](/fr/services/creation-site-web-montreal), ou [démarrez votre projet](/fr/start) pour recevoir un plan suggéré en une minute environ.",
    ],
  },
  {
    pair: "website-or-app",
    slug: "site-web-ou-application-pme",
    title: "Site web ou application : de quoi votre PME a-t-elle vraiment besoin?",
    description:
      "Un guide en langage clair pour choisir entre un site web, une application web et une application mobile pour une petite entreprise, avec les questions qui tranchent.",
    date: "2026-12-09",
    readMinutes: 4,
    body: [
      "Beaucoup d'entrepreneurs nous demandent une application alors qu'un bon site web ferait le travail, et d'autres essaient de faire entrer des fonctions d'application dans un site qui n'a pas été conçu pour ça. Voici comment savoir ce qu'il vous faut.",
      "## Un site web sert à être trouvé et choisi",
      "Si votre objectif est que de nouveaux clients vous trouvent sur Google, comprennent ce que vous offrez et vous contactent ou réservent, il vous faut un site web. Il doit charger vite sur un téléphone, expliquer clairement vos services et rendre la prochaine étape évidente : appeler, réserver, demander une soumission. La plupart des PME devraient commencer par là.",
      "## Une application web sert à faire un travail",
      "Si les gens doivent se connecter et faire quelque chose régulièrement, comme gérer des réservations, passer des commandes, suivre des travaux ou consulter leurs factures, c'est une application. Une application web fonctionne dans le navigateur sur tous les appareils, sans approbation des magasins d'applications, et c'est souvent la façon la plus économique de la construire.",
      "## Une application mobile sert à un usage quotidien, en déplacement",
      "Choisissez une application mobile quand les clients l'utiliseront souvent et qu'elle profite du téléphone lui-même : notifications, appareil photo, localisation ou fonctionnement hors ligne. Elle coûte plus cher à développer et à maintenir, parce qu'elle doit fonctionner sur iPhone et Android et passer par les magasins d'applications.",
      "## Les questions qui tranchent",
      "- Les gens l'utiliseront-ils une fois pour vous découvrir, ou souvent pour accomplir quelque chose?\n- Ont-ils besoin d'un compte?\n- Avez-vous besoin de notifications, de l'appareil photo ou d'un usage hors ligne?\n- L'objectif principal est-il d'avoir plus de clients, ou de faire gagner du temps à votre équipe?",
      "## Souvent, la réponse est les deux, par étapes",
      "Un parcours courant : un solide site web d'abord, puis une application web pour le travail qui gruge le temps de votre équipe, puis une application mobile seulement si les clients en veulent clairement une. Nous construisons les trois, alors nous pouvons recommander l'étape qui a du sens maintenant. Lisez-en plus sur les [sites web](/fr/services/creation-site-web-montreal) et les [applications web et mobiles](/fr/services/developpement-application-montreal), ou [parlez-nous de votre projet](/fr/start).",
    ],
  },
];

export const posts: Record<Locale, Post[]> = { en, fr };
export const getPost = (lang: Locale, slug: string) => posts[lang].find((p) => p.slug === slug);
/** The same article in another language (for hreflang and the language switch). */
export const pairOf = (lang: Locale, pair: string) => posts[lang].find((p) => p.pair === pair);
export const postHref = (lang: Locale, slug: string) => `/${lang}/blog/${slug}`;
