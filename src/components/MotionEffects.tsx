"use client";

import { useEffect } from "react";

/**
 * Site-wide micro-interactions, wired with one delegated listener:
 * - magnetic buttons: large buttons lean toward the cursor
 * - 3D tilt: cards tip toward the cursor
 * Only for a real mouse and when the visitor hasn't asked for reduced motion.
 */
const MAGNET = ".btn-lg, .header-cta";
const TILT = ".card, .tilt";

export function MotionEffects() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const release = (el: HTMLElement | null, props: string[]) => {
      if (el) props.forEach((p) => el.style.removeProperty(p));
    };

    const apply = () => {
      frame = 0;
      const e = last;
      if (!e) return;
      const target = e.target instanceof Element ? e.target : null;

      const m = target?.closest<HTMLElement>(MAGNET) ?? null;
      if (m !== magnet) {
        release(magnet, ["--mx", "--my"]);
        magnet = m;
      }
      if (m) {
        const r = m.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        m.style.setProperty("--mx", `${(dx * 6).toFixed(2)}px`);
        m.style.setProperty("--my", `${(dy * 5).toFixed(2)}px`);
      }

      const c = target?.closest<HTMLElement>(TILT) ?? null;
      if (c !== tilt) {
        release(tilt, ["--rx", "--ry"]);
        tilt = c;
      }
      if (c) {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        c.style.setProperty("--ry", `${(px * 5).toFixed(2)}deg`);
        c.style.setProperty("--rx", `${(-py * 5).toFixed(2)}deg`);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      release(magnet, ["--mx", "--my"]);
      release(tilt, ["--rx", "--ry"]);
      magnet = tilt = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, []);
  return null;
}
