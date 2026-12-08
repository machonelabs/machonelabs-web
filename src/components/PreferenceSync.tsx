"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/i18n/config";

/**
 * Keeps visitor preferences in sync across navigations:
 * - re-applies the saved light/dark theme (the root layout swaps when the language changes)
 * - remembers the current language so "/" sends returning visitors to it (read by proxy.ts)
 */
export function PreferenceSync({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      const theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      document.documentElement.dataset.theme = theme;
    } catch {
      /* storage unavailable */
    }
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax; secure`;
  }, [pathname, locale]);
  return null;
}
