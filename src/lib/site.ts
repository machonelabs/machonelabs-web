export const site = {
  name: "Mach One Labs",
  url: "https://machonelabs.com",
  email: "support@machonelabs.com",
  tagline: "Breaking software barriers",
  description:
    "Mach One Labs is a Montreal software studio. We design, build, test and ship SaaS products, websites, apps and AI agent workflows for small businesses of every kind.",
  location: "Montreal, Quebec, Canada",
  // Replace with your Cal.com or Calendly link when it's ready.
  bookingUrl: "mailto:support@machonelabs.com?subject=Book%20a%20free%2020-minute%20call",
  socials: [
    { name: "LinkedIn", href: "https://www.linkedin.com/company/machonelabs" },
    { name: "Instagram", href: "https://www.instagram.com/machonelabs" },
    { name: "YouTube", href: "https://www.youtube.com/channel/UCGiaT-361UOo3zR_Xv6ZPBw" },
    { name: "X", href: "https://x.com/machonelabs" },
    { name: "Email", href: "mailto:sales@machonelabs.com" },
  ],
} as const;

export type SocialName = (typeof site.socials)[number]["name"];
