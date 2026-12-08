"use client";

import { useEffect } from "react";

/**
 * Drives the page-wide motion with CSS variables:
 * --mx / --my  pointer position (-1..1) for gentle parallax on the mountains
 * --sy         scroll progress (0..1) so the scene slowly sinks as you scroll
 * data-scrolled on <html> so the header tightens up after the hero.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      root.style.setProperty("--sy", (window.scrollY / max).toFixed(4));
      root.dataset.scrolled = window.scrollY > window.innerHeight * 0.4 ? "true" : "false";
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const tick = () => {
      cx += (mx - cx) * 0.06;
      cy += (my - cy) * 0.06;
      root.style.setProperty("--mx", cx.toFixed(4));
      root.style.setProperty("--my", cy.toFixed(4));
      frame = Math.abs(mx - cx) > 0.001 || Math.abs(my - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduce) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
