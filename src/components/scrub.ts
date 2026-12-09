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
let paged = false;

/** In paged mode, scroll position no longer drives `--p`; pages play it in instead. */
export function setPagedScrub(v: boolean) {
  paged = v;
}

/** Light up every scrubbed element inside `container`, top to bottom. */
export function playScrub(container: Element, duration = 1300) {
  const inside = [...items].filter((it) => container.contains(it.el));
  inside
    .sort((a, b) => a.el.getBoundingClientRect().top - b.el.getBoundingClientRect().top)
    .forEach((it, n) => {
      const from = Math.max(0, it.last);
      const start = performance.now() + n * 140;
      const tick = (now: number) => {
        const k = Math.min(1, Math.max(0, (now - start) / duration));
        const e = 1 - Math.pow(1 - k, 3);
        it.last = from + (1 - from) * e;
        it.el.style.setProperty("--p", it.last.toFixed(4));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
}

/** Show scrubbed elements inside `container` fully lit, without animating. */
export function fillScrub(container: Element) {
  for (const it of items) {
    if (container.contains(it.el)) {
      it.last = 1;
      it.el.style.setProperty("--p", "1");
    }
  }
}

/** Reset scrubbed elements inside `container` so they play again next visit. */
export function resetScrub(container: Element) {
  for (const it of items) {
    if (container.contains(it.el)) {
      it.last = 0;
      it.el.style.setProperty("--p", "0");
    }
  }
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function update() {
  frame = 0;
  if (paged) return;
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
    if (document.documentElement.classList.contains("paged")) {
      paged = true;
      item.last = 0;
      el.style.setProperty("--p", "0");
    }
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
