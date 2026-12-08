"use client";

import { useEffect, useRef } from "react";

/**
 * Click-through canvas for the 3D paper jet.
 * three.js is only downloaded after the first interaction (or a few idle seconds),
 * so it never competes with the first paint. Skipped entirely for reduced motion.
 */
export function JetLayer() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let dispose: (() => void) | undefined;
    let cancelled = false;
    let started = false;
    const triggers = ["pointermove", "scroll", "touchstart", "keydown", "wheel"] as const;

    const stopWaiting = () => {
      window.clearTimeout(timer);
      triggers.forEach((e) => window.removeEventListener(e, start));
    };
    function start() {
      if (started) return;
      started = true;
      stopWaiting();
      import("./scene")
        .then(({ createJet }) => {
          if (!cancelled && canvas) dispose = createJet(canvas);
        })
        .catch(() => {
          /* no WebGL: the page works fine without the jet */
        });
    }
    const timer = window.setTimeout(start, 6000);
    triggers.forEach((e) => window.addEventListener(e, start, { passive: true }));

    return () => {
      cancelled = true;
      stopWaiting();
      dispose?.();
    };
  }, []);

  return <canvas ref={ref} className="jet-layer" aria-hidden="true" />;
}
