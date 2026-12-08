"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Re-applies the saved theme after client-side navigation (e.g. switching language). */
export function ThemeSync() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      const theme = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      document.documentElement.dataset.theme = theme;
    } catch {
      /* ignore */
    }
  }, [pathname]);
  return null;
}
