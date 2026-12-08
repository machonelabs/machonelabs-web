import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale, LOCALE_COOKIE, locales, type Locale } from "@/i18n/config";

/**
 * Locale routing.
 * Every page lives under /en or /fr. A request without a locale prefix
 * (e.g. "/", "/start") is redirected to the best match:
 *   1. the language the visitor picked before (cookie)
 *   2. the browser's Accept-Language preferences
 *   3. English
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasPrefix = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasPrefix) return;

  const url = request.nextUrl.clone();
  url.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

function pickLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (saved && hasLocale(saved)) return saved;
  return negotiate(request.headers.get("accept-language")) ?? defaultLocale;
}

/** Minimal RFC 9110 Accept-Language negotiation: sort by q, match on primary subtag. */
function negotiate(header: string | null): Locale | undefined {
  if (!header) return;
  const ranked = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { lang: tag.split("-")[0], q: q ? Number(q.trim().slice(2)) || 0 : 1, i };
    })
    .filter((r) => r.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  return ranked.map((r) => r.lang).find(hasLocale);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension
  // (favicon.ico, icon.svg, robots.txt, sitemap.xml, opengraph-image.png, …).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
