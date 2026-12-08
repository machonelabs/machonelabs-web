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
