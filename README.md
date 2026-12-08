# machonelabs.com

Website for **Mach One Labs**, a Montreal software studio.

Built with Next.js (App Router) and TypeScript. Plain CSS, no UI framework.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Where things live

- `app/page.tsx`: the page sections
- `app/globals.css`: all styles, including the animated mountain background
- `components/Planner.tsx`: the 4-question project planner
- `lib/site.ts`: name, email, booking link and social links (edit these first)
- `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`, `app/opengraph-image.png`: icons and share image

## Deploy

Pushing to `main` deploys to Vercel automatically.

## Project structure

```
src/
  proxy.ts                      # locale routing: "/" → /en or /fr (cookie, then Accept-Language)
  app/
    [lang]/                     # root layout per locale (<html lang>, metadata, JSON-LD)
      (marketing)/              # route group: homepage, URL /en, /fr
        page.tsx
        _components/            # private, colocated: Bento, FlightPath, BusyworkCalculator, Spotlight
      (funnel)/start/           # route group: guided questionnaire, URL /en/start
        page.tsx
        _components/StartFlow.tsx
      [...rest]/page.tsx        # unknown paths → localized 404
      not-found.tsx, error.tsx
    sitemap.ts, robots.ts, manifest.ts, icons, globals.css
  components/                   # shared UI: Header, Logo, ThemeToggle, Socials, Reveal, PreferenceSync
  i18n/
    config.ts                   # locales, hasLocale guard, hreflang tags (client-safe)
    get-dictionary.ts           # server-only, lazy-loads one dictionary per request
    dictionaries/en.ts, fr.ts   # fr is type-checked against en's shape
    types.ts                    # type-only imports for client components
  lib/
    routes.ts                   # every route + href() and hreflang alternates in one place
    site.ts                     # company details, socials
```

Add a page: create it under the right route group, add its name to `routes` in `src/lib/routes.ts`,
and the sitemap and hreflang tags pick it up automatically.
