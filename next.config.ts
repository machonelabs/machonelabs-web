import type { NextConfig } from "next";

const isProd = process.env.VERCEL_ENV === "production";
// Google Tag Manager is production-only, so only production allows its Google hosts.
const gtm = (hosts: string) => (isProd ? ` ${hosts}` : "");

// Content Security Policy. Next.js needs inline scripts for hydration and our theme/JSON-LD tags.
// Vercel preview deployments also inject the Vercel toolbar from vercel.live.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${gtm("https://*.googletagmanager.com")}${isProd ? "" : " https://vercel.live"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://images.unsplash.com https://vercel.com https://vercel.live${gtm("https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com")}`,
  "font-src 'self' data:",
  `connect-src 'self'${gtm("https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://*.google.com")}${isProd ? "" : " https://vercel.live wss://ws-us3.pusher.com"}`,
  `frame-src ${isProd ? "https://*.googletagmanager.com" : "https://vercel.live"}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Locale redirects live in src/proxy.ts (Accept-Language + saved preference).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
