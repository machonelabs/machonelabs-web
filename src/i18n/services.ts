import "server-only";
import type { Locale } from "./config";

/**
 * Service landing pages: one page per service and language, written for search.
 * Each page targets the way people actually search ("web design Montreal",
 * "création de site web Montréal") while saying only what the studio really offers.
 */
import { SERVICE_IDS, type ServiceId } from "@/lib/services";

export { SERVICE_IDS, type ServiceId };

type Service = {
  /** Short name for links and breadcrumbs. */
  name: string;
  /** <title> (the site name is appended). */
  title: string;
  description: string;
  h1: string;
  lead: string;
  includes: { title: string; text: string }[];
  fit: string[];
  faqs: { q: string; a: string }[];
};

type ServicesCopy = {
  index: { title: string; description: string; h1: string; lead: string; eyebrow: string };
  ui: {
    home: string;
    services: string;
    eyebrow: string;
    includes: string;
    fit: string;
    process: string;
    faq: string;
    related: string;
    book: string;
    learn: string;
  };
  items: Record<ServiceId, Service>;
};

const en: ServicesCopy = {
  index: {
    title: "Services: websites, apps, SaaS and AI in Montreal",
    description:
      "Website design, web and mobile apps, SaaS products, AI agents and automation for small businesses, from a Montreal software studio. Fixed-price quotes, you own everything.",
    h1: "Software services for small businesses, from Montreal.",
    lead: "One small senior team that designs, builds and launches everything tech for your business. Pick a service to see what's included and how a project runs.",
    eyebrow: "Services",
  },
  ui: {
    home: "Home",
    services: "Services",
    eyebrow: "Mach One Labs · Montréal",
    includes: "What you get",
    fit: "A good fit if",
    process: "How a project runs",
    faq: "Questions",
    related: "Other services",
    book: "Email us",
    learn: "Learn more",
  },
  items: {
    websites: {
      name: "Website design",
      title: "Website design & development in Montreal",
      description:
        "Fast, mobile-first websites for Montreal small businesses, designed and built to bring in customers. Fixed-price quote, bilingual EN/FR, you own the site.",
      h1: "Website design and development in Montreal.",
      lead: "Websites that bring in customers, not just visitors. We design and build fast, mobile-first sites that are easy to find on Google, easy to use on a phone, and easy for you to update.",
      includes: [
        { title: "Custom design", text: "A design made for your business and your customers, which you can click through before any code is written." },
        { title: "Mobile-first and fast", text: "Built for phones first and tuned for speed, so visitors don't leave before the page loads." },
        { title: "Built to be found", text: "Clean structure, page titles, descriptions, structured data and a sitemap, so search engines understand your business." },
        { title: "English and French", text: "Bilingual sites done properly, with each language on its own pages so both can rank." },
        { title: "Bookings, forms and payments", text: "Online booking, quote requests, contact forms or a shop, connected to the tools you already use." },
        { title: "Yours to keep", text: "The code, design, domain and accounts are yours. No lock-in, and we stay on hand after launch." },
      ],
      fit: [
        "You don't have a website yet, or yours is slow, dated or hard to use on a phone.",
        "You want more calls, bookings or quote requests from people searching online.",
        "You need a bilingual site for customers in Quebec and beyond.",
      ],
      faqs: [
        {
          q: "How much does a website cost?",
          a: "It depends on the number of pages and features, so we don't guess. After a free 20-minute call you get a fixed-price quote in writing, so you know the full cost before work starts.",
        },
        {
          q: "How long does a website take?",
          a: "A simple website usually takes a few weeks. Your plan includes a clear timeline before we start, and you see live previews along the way.",
        },
        {
          q: "Can you redesign my existing website?",
          a: "Yes. We can redesign it, speed it up or rebuild it on a modern stack while keeping what already works, including your search rankings where possible.",
        },
      ],
    },
    apps: {
      name: "App development",
      title: "Web and mobile app development in Montreal",
      description:
        "Custom web and mobile apps for small businesses: booking, ordering, client portals and internal tools. Built in Montreal with a fixed-price quote.",
      h1: "Web and mobile app development in Montreal.",
      lead: "Apps your customers actually enjoy using. We build booking systems, client portals, ordering apps and internal tools that fit how your business really works.",
      includes: [
        { title: "Clickable prototype first", text: "You try the app's screens before we build, so the important decisions are made early and cheaply." },
        { title: "Web, iPhone and Android", text: "A web app, a mobile app or both, depending on how your customers and team will use it." },
        { title: "Accounts and payments", text: "Sign-in, roles, online payments and notifications, set up securely." },
        { title: "Connected to your tools", text: "Calendars, CRMs, accounting and spreadsheets, so data flows without copy and paste." },
        { title: "Tested on real devices", text: "We test on real phones and browsers and check speed and security before launch." },
        { title: "Support after launch", text: "Fixes, updates and new features when you need them. We reply within one business day." },
      ],
      fit: [
        "Your customers book, order or check status by phone or email, and it takes too much time.",
        "Your team juggles spreadsheets and paper for work an app could handle.",
        "You have an app idea and want a team that will build it end to end.",
      ],
      faqs: [
        {
          q: "Do I need a mobile app or a web app?",
          a: "Often a web app that works well on phones is enough, and it costs less. We'll recommend what fits after the first call, and the plan explains why.",
        },
        {
          q: "Who owns the app and the code?",
          a: "You do. The code, designs and accounts are yours, and you can take them anywhere.",
        },
        {
          q: "Can you add features to an app I already have?",
          a: "Yes. We can review your existing app, fix what's broken and add new features.",
        },
      ],
    },
    saas: {
      name: "SaaS development",
      title: "SaaS product development: from idea to paying customers",
      description:
        "We turn your software idea into a SaaS product people pay for: design, development, subscriptions and launch. A small senior team, fixed-price phases.",
      h1: "SaaS development, from idea to paying customers.",
      lead: "Your idea, turned into a product people pay for. We design, build and launch SaaS products with subscriptions, accounts and dashboards, starting with the smallest version worth selling.",
      includes: [
        { title: "A focused first version", text: "We help you cut the idea down to the version customers will pay for, so you launch sooner." },
        { title: "Subscriptions and billing", text: "Plans, trials, invoices and payments set up from the start." },
        { title: "Accounts and teams", text: "Sign-up, sign-in, roles and team workspaces that are secure by default." },
        { title: "Dashboards and admin", text: "The screens your customers use and the tools you need to run the business." },
        { title: "Built to grow", text: "Modern, well-documented code and cloud hosting that scales as customers arrive." },
        { title: "Launch and iterate", text: "We launch with you, watch how people use it and keep improving it." },
      ],
      fit: [
        "You have a software idea and need a technical team to build it.",
        "You run a service business and want to turn your know-how into a product.",
        "You have a prototype that now needs to become a real product.",
      ],
      faqs: [
        {
          q: "Do I need a technical co-founder?",
          a: "No. We act as your technical team, explain decisions in plain language and hand over everything so you can hire later if you want.",
        },
        {
          q: "How do you price a SaaS project?",
          a: "In fixed-price phases. Each phase has a written scope, timeline and price before it starts.",
        },
        {
          q: "Who owns the product?",
          a: "You own it all: code, designs, accounts and domains.",
        },
      ],
    },
    "ai-agents": {
      name: "AI agents",
      title: "AI agents for small businesses",
      description:
        "Custom AI agents that answer customers, book appointments and handle back-office busywork, connected to your calendar, email and CRM. Built in Montreal.",
      h1: "AI agents for small businesses.",
      lead: "AI agents that handle the busywork. We build assistants that answer questions, move appointments, update your CRM and email clients, connected to the tools you already use.",
      includes: [
        { title: "Customer-facing assistants", text: "Answer common questions, qualify leads and book appointments on your website or by message." },
        { title: "Back-office agents", text: "Handle scheduling, follow-ups, data entry and reports so your team can focus on clients." },
        { title: "Connected to your tools", text: "Calendar, email, CRM, spreadsheets and accounting, with clear limits on what the agent can do." },
        { title: "You stay in control", text: "Approval steps for anything important, and a log of what the agent did and why." },
        { title: "Privacy built in", text: "Only the data the job needs, stored and handled with care." },
        { title: "Measured and improved", text: "We track the time saved and keep tuning the agent after launch." },
      ],
      fit: [
        "Your team spends hours each week on repetitive emails, scheduling or data entry.",
        "Customers ask the same questions again and again.",
        "You want to try AI in your business without a big, risky project.",
      ],
      faqs: [
        {
          q: "What can an AI agent do for my business?",
          a: "Typical jobs are answering questions, booking and moving appointments, following up with leads, and keeping your CRM and spreadsheets up to date.",
        },
        {
          q: "Is my data safe?",
          a: "We give the agent access only to what the job needs, add approval steps for important actions, and explain exactly where your data goes.",
        },
        {
          q: "How do we start?",
          a: "Start with one task that wastes the most time. We build an agent for it, measure the result, and expand from there.",
        },
      ],
    },
    automation: {
      name: "Business automation",
      title: "Business automation and integrations for small businesses",
      description:
        "Connect your forms, spreadsheets, email, CRM and accounting so work moves on its own. Business automation for small businesses, from a Montreal studio.",
      h1: "Business automation for small businesses.",
      lead: "Your tools, finally working together. We connect forms, spreadsheets, email, CRMs and accounting so information moves on its own and nobody copies and pastes all day.",
      includes: [
        { title: "Workflow review", text: "We map how work moves today and find the steps worth automating first." },
        { title: "Integrations", text: "Your existing apps connected through their APIs, so data stays in sync." },
        { title: "Automatic follow-ups", text: "Emails, reminders and notifications sent at the right time without anyone remembering to." },
        { title: "Reports and dashboards", text: "The numbers you check every week, updated automatically." },
        { title: "Reliable by design", text: "Alerts when something fails, and a clear record of every run." },
        { title: "Documented and handed over", text: "Everything is written down and yours, so you're never stuck." },
      ],
      fit: [
        "You copy the same information between apps every day.",
        "Leads or invoices slip through the cracks because follow-ups are manual.",
        "You want to know what busywork is costing you and get those hours back.",
      ],
      faqs: [
        {
          q: "Which tools can you connect?",
          a: "Most tools with an API or export: forms, Google Workspace, Microsoft 365, CRMs, accounting software, Slack and more. We'll confirm on the first call.",
        },
        {
          q: "What does automation cost?",
          a: "It depends on the workflows. You get a fixed-price quote after a free 20-minute call, and the homepage calculator gives a quick idea of what busywork costs you.",
        },
        {
          q: "Will it break when a tool changes?",
          a: "We build in alerts and keep the setup documented, and we're on hand for fixes and updates after launch.",
        },
      ],
    },
  },
};

const fr: ServicesCopy = {
  index: {
    title: "Services : sites web, applications, SaaS et IA à Montréal",
    description:
      "Création de sites web, applications web et mobiles, produits SaaS, agents IA et automatisation pour les PME, par un studio logiciel montréalais. Devis à prix fixe, tout vous appartient.",
    h1: "Des services logiciels pour les PME, depuis Montréal.",
    lead: "Une petite équipe senior qui conçoit, développe et lance tout ce qui est techno pour votre entreprise. Choisissez un service pour voir ce qui est inclus et comment se déroule un projet.",
    eyebrow: "Services",
  },
  ui: {
    home: "Accueil",
    services: "Services",
    eyebrow: "Mach One Labs · Montréal",
    includes: "Ce que vous obtenez",
    fit: "C'est pour vous si",
    process: "Comment se déroule un projet",
    faq: "Questions",
    related: "Autres services",
    book: "Écrivez-nous",
    learn: "En savoir plus",
  },
  items: {
    websites: {
      name: "Création de site web",
      title: "Création et conception de site web à Montréal",
      description:
        "Des sites web rapides et pensés pour le mobile pour les PME de Montréal, conçus pour attirer des clients. Devis à prix fixe, bilingue FR/EN, le site vous appartient.",
      h1: "Création de site web à Montréal.",
      lead: "Des sites qui attirent des clients, pas seulement des visiteurs. Nous concevons et développons des sites rapides, pensés pour le mobile, faciles à trouver sur Google et faciles à mettre à jour.",
      includes: [
        { title: "Design sur mesure", text: "Un design pensé pour votre entreprise et vos clients, que vous pouvez essayer avant qu'une seule ligne de code soit écrite." },
        { title: "Rapide et pensé pour le mobile", text: "Conçu d'abord pour le téléphone et optimisé pour la vitesse, pour que les visiteurs restent." },
        { title: "Facile à trouver", text: "Structure propre, titres, descriptions, données structurées et plan du site, pour que les moteurs de recherche comprennent votre entreprise." },
        { title: "Français et anglais", text: "Un site bilingue bien fait, chaque langue sur ses propres pages pour que les deux soient bien référencées." },
        { title: "Réservations, formulaires et paiements", text: "Réservation en ligne, demandes de soumission, formulaires ou boutique, reliés à vos outils actuels." },
        { title: "Il vous appartient", text: "Le code, le design, le domaine et les comptes sont à vous. Aucun verrouillage, et nous restons disponibles après le lancement." },
      ],
      fit: [
        "Vous n'avez pas encore de site, ou le vôtre est lent, daté ou difficile à utiliser sur un téléphone.",
        "Vous voulez plus d'appels, de réservations ou de demandes de soumission venant de Google.",
        "Vous avez besoin d'un site bilingue pour vos clients au Québec et ailleurs.",
      ],
      faqs: [
        {
          q: "Combien coûte un site web?",
          a: "Cela dépend du nombre de pages et des fonctionnalités, alors nous ne devinons pas. Après un appel gratuit de 20 minutes, vous recevez un devis écrit à prix fixe, avant que le travail commence.",
        },
        {
          q: "Combien de temps faut-il pour créer un site?",
          a: "Un site simple prend généralement quelques semaines. Votre plan comprend un échéancier clair, et vous voyez des aperçus en direct tout au long du projet.",
        },
        {
          q: "Pouvez-vous refaire mon site actuel?",
          a: "Oui. Nous pouvons le redessiner, l'accélérer ou le reconstruire sur une base moderne en gardant ce qui fonctionne déjà, y compris votre référencement quand c'est possible.",
        },
      ],
    },
    apps: {
      name: "Développement d'applications",
      title: "Développement d'applications web et mobiles à Montréal",
      description:
        "Applications web et mobiles sur mesure pour les PME : réservation, commandes, portails clients et outils internes. Développées à Montréal, devis à prix fixe.",
      h1: "Développement d'applications web et mobiles à Montréal.",
      lead: "Des applications que vos clients aiment vraiment utiliser. Nous développons des systèmes de réservation, des portails clients, des applications de commande et des outils internes adaptés à votre façon de travailler.",
      includes: [
        { title: "Prototype cliquable d'abord", text: "Vous essayez les écrans avant le développement, pour prendre les décisions importantes tôt et à moindre coût." },
        { title: "Web, iPhone et Android", text: "Une application web, mobile ou les deux, selon l'usage de vos clients et de votre équipe." },
        { title: "Comptes et paiements", text: "Connexion, rôles, paiements en ligne et notifications, configurés de façon sécuritaire." },
        { title: "Reliée à vos outils", text: "Calendriers, CRM, comptabilité et tableurs, pour que les données circulent sans copier-coller." },
        { title: "Testée sur de vrais appareils", text: "Nous testons sur de vrais téléphones et navigateurs, et vérifions la vitesse et la sécurité avant le lancement." },
        { title: "Soutien après le lancement", text: "Corrections, mises à jour et nouvelles fonctionnalités au besoin. Réponse en un jour ouvrable." },
      ],
      fit: [
        "Vos clients réservent, commandent ou font un suivi par téléphone ou courriel, et ça prend trop de temps.",
        "Votre équipe jongle avec des tableurs et du papier pour un travail qu'une application pourrait faire.",
        "Vous avez une idée d'application et cherchez une équipe pour la réaliser de A à Z.",
      ],
      faqs: [
        {
          q: "Ai-je besoin d'une application mobile ou web?",
          a: "Souvent, une application web qui fonctionne bien sur téléphone suffit et coûte moins cher. Nous vous recommandons la bonne option après le premier appel.",
        },
        {
          q: "À qui appartiennent l'application et le code?",
          a: "À vous. Le code, le design et les comptes vous appartiennent, et vous pouvez les emporter n'importe où.",
        },
        {
          q: "Pouvez-vous ajouter des fonctionnalités à mon application actuelle?",
          a: "Oui. Nous pouvons analyser votre application, corriger ce qui ne fonctionne pas et ajouter de nouvelles fonctionnalités.",
        },
      ],
    },
    saas: {
      name: "Développement SaaS",
      title: "Développement de produit SaaS : de l'idée aux clients payants",
      description:
        "Nous transformons votre idée en produit SaaS que les gens paient : design, développement, abonnements et lancement. Une petite équipe senior, des phases à prix fixe.",
      h1: "Développement SaaS, de l'idée aux clients payants.",
      lead: "Votre idée, transformée en produit que les gens paient. Nous concevons, développons et lançons des produits SaaS avec abonnements, comptes et tableaux de bord, en commençant par la plus petite version qui vaut la peine d'être vendue.",
      includes: [
        { title: "Une première version ciblée", text: "Nous vous aidons à réduire l'idée à la version que les clients paieront, pour lancer plus tôt." },
        { title: "Abonnements et facturation", text: "Forfaits, essais, factures et paiements configurés dès le départ." },
        { title: "Comptes et équipes", text: "Inscription, connexion, rôles et espaces d'équipe sécuritaires par défaut." },
        { title: "Tableaux de bord et administration", text: "Les écrans de vos clients et les outils dont vous avez besoin pour gérer l'entreprise." },
        { title: "Prêt à grandir", text: "Un code moderne et documenté, et un hébergement infonuagique qui suit la croissance." },
        { title: "Lancer et améliorer", text: "Nous lançons avec vous, observons l'utilisation et continuons d'améliorer le produit." },
      ],
      fit: [
        "Vous avez une idée de logiciel et avez besoin d'une équipe technique pour la réaliser.",
        "Vous dirigez une entreprise de services et voulez transformer votre savoir-faire en produit.",
        "Vous avez un prototype qui doit maintenant devenir un vrai produit.",
      ],
      faqs: [
        {
          q: "Ai-je besoin d'un cofondateur technique?",
          a: "Non. Nous agissons comme votre équipe technique, expliquons nos choix en langage clair et vous remettons tout pour que vous puissiez embaucher plus tard.",
        },
        {
          q: "Comment établissez-vous le prix d'un projet SaaS?",
          a: "Par phases à prix fixe. Chaque phase a une portée, un échéancier et un prix écrits avant de commencer.",
        },
        {
          q: "À qui appartient le produit?",
          a: "Tout vous appartient : code, design, comptes et domaines.",
        },
      ],
    },
    "ai-agents": {
      name: "Agents IA",
      title: "Agents IA pour les PME",
      description:
        "Des agents IA sur mesure qui répondent aux clients, prennent les rendez-vous et s'occupent des tâches administratives, reliés à votre calendrier, courriel et CRM. Conçus à Montréal.",
      h1: "Des agents IA pour les PME.",
      lead: "Des agents IA qui s'occupent des tâches répétitives. Nous créons des assistants qui répondent aux questions, déplacent les rendez-vous, mettent à jour votre CRM et écrivent aux clients, reliés à vos outils actuels.",
      includes: [
        { title: "Assistants pour vos clients", text: "Répondre aux questions fréquentes, qualifier les prospects et prendre des rendez-vous sur votre site ou par message." },
        { title: "Agents pour l'administration", text: "Gérer l'horaire, les suivis, la saisie de données et les rapports pour que votre équipe se concentre sur les clients." },
        { title: "Reliés à vos outils", text: "Calendrier, courriel, CRM, tableurs et comptabilité, avec des limites claires sur ce que l'agent peut faire." },
        { title: "Vous gardez le contrôle", text: "Des étapes d'approbation pour tout ce qui est important, et un journal de ce que l'agent a fait et pourquoi." },
        { title: "Confidentialité intégrée", text: "Seulement les données nécessaires, conservées et traitées avec soin." },
        { title: "Mesurés et améliorés", text: "Nous mesurons le temps gagné et continuons d'ajuster l'agent après le lancement." },
      ],
      fit: [
        "Votre équipe passe des heures chaque semaine sur des courriels, des horaires ou de la saisie de données.",
        "Vos clients posent sans cesse les mêmes questions.",
        "Vous voulez essayer l'IA dans votre entreprise sans projet lourd ni risqué.",
      ],
      faqs: [
        {
          q: "Que peut faire un agent IA pour mon entreprise?",
          a: "Répondre aux questions, prendre et déplacer des rendez-vous, relancer les prospects et garder votre CRM et vos tableurs à jour, par exemple.",
        },
        {
          q: "Mes données sont-elles en sécurité?",
          a: "L'agent n'a accès qu'à ce dont il a besoin, les actions importantes demandent une approbation, et nous vous expliquons exactement où vont vos données.",
        },
        {
          q: "Par où commencer?",
          a: "Par la tâche qui vous fait perdre le plus de temps. Nous créons un agent pour celle-ci, mesurons le résultat, puis élargissons.",
        },
      ],
    },
    automation: {
      name: "Automatisation",
      title: "Automatisation et intégrations pour les PME",
      description:
        "Reliez vos formulaires, tableurs, courriels, CRM et comptabilité pour que le travail avance tout seul. Automatisation d'entreprise pour les PME, par un studio montréalais.",
      h1: "Automatisation d'entreprise pour les PME.",
      lead: "Vos outils, enfin connectés. Nous relions formulaires, tableurs, courriels, CRM et comptabilité pour que l'information circule toute seule et que personne ne passe la journée à copier-coller.",
      includes: [
        { title: "Analyse de vos processus", text: "Nous cartographions le travail actuel et trouvons les étapes à automatiser en premier." },
        { title: "Intégrations", text: "Vos applications reliées par leurs API, pour que les données restent synchronisées." },
        { title: "Suivis automatiques", text: "Courriels, rappels et notifications envoyés au bon moment, sans que personne n'ait à y penser." },
        { title: "Rapports et tableaux de bord", text: "Les chiffres que vous vérifiez chaque semaine, mis à jour automatiquement." },
        { title: "Fiable par conception", text: "Des alertes en cas d'échec et un historique clair de chaque exécution." },
        { title: "Documenté et remis", text: "Tout est écrit et vous appartient, pour ne jamais rester coincé." },
      ],
      fit: [
        "Vous copiez les mêmes informations d'une application à l'autre chaque jour.",
        "Des prospects ou des factures passent entre les mailles parce que les suivis sont manuels.",
        "Vous voulez savoir ce que les tâches répétitives vous coûtent et récupérer ces heures.",
      ],
      faqs: [
        {
          q: "Quels outils pouvez-vous connecter?",
          a: "La plupart des outils qui ont une API ou un export : formulaires, Google Workspace, Microsoft 365, CRM, logiciels comptables, Slack et plus. Nous confirmons lors du premier appel.",
        },
        {
          q: "Combien coûte l'automatisation?",
          a: "Cela dépend des processus. Vous recevez un devis à prix fixe après un appel gratuit de 20 minutes, et le calculateur de la page d'accueil donne une idée de ce que les tâches répétitives vous coûtent.",
        },
        {
          q: "Est-ce que ça va briser si un outil change?",
          a: "Nous intégrons des alertes, documentons la configuration et restons disponibles pour les corrections et mises à jour après le lancement.",
        },
      ],
    },
  },
};

export const getServices = (lang: Locale) => (lang === "fr" ? fr : en);
