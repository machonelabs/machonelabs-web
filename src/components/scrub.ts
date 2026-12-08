"use client";

import { useEffect, type RefObject } from "react";

/**
 * Scroll scrubbing: writes `--p` (0 → 1) on an element as it travels through the
 * viewport, from when its top reaches `start` (fraction of viewport height) to
 * when it reaches `end`. One shared, rAF-throttled listener drives every element.
 * CSS does the rest, so animation stays on the compositor and stays smooth.
 */
type Item = { el: HTMLElement; start: number; end: number; last: number };

const items = new Set<Item>();
let frame = 0;
let bound = false;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function update() {
  frame = 0;
  const vh = window.innerHeight;
  for (const it of items) {
    const top = it.el.getBoundingClientRect().top;
    const p = clamp((it.start * vh - top) / ((it.start - it.end) * vh));
    if (Math.abs(p - it.last) > 0.0005) {
      it.last = p;
      it.el.style.setProperty("--p", p.toFixed(4));
    }
  }
}
const schedule = () => {
  if (!frame) frame = requestAnimationFrame(update);
};

export function useScrub(ref: RefObject<HTMLElement | null>, start = 0.9, end = 0.35) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    const item: Item = { el, start, end, last: -1 };
    items.add(item);
    if (!bound) {
      bound = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule);
    }
    schedule();
    return () => {
      items.delete(item);
    };
  }, [ref, start, end]);
}
