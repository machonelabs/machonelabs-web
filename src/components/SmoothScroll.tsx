"use client";

import { useEffect } from "react";

/**
 * Inertial smooth scrolling (Lenis) for mouse wheels and trackpads, so
 * scroll-driven animation glides instead of stepping. Touch keeps native
 * scrolling, and it's skipped entirely for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.classList.contains("paged")) return; // the pager handles scrolling
    let destroy: (() => void) | undefined;
    let cancelled = false;
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 0.9, anchors: { offset: -80 } });
      destroy = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);
  return null;
}
