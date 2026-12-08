"use client";

import { useEffect, useState } from "react";

/** Cycles through words. All words share one grid cell, so the box is always as wide as the longest word and nothing around it shifts. */
export function RotatingWord({ words, interval = 2200 }: { words: string[]; interval?: number }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % words.length), interval);
    return () => window.clearInterval(id);
  }, [words.length, interval]);

  return (
    <span className="rotator">
      {words.map((w, n) => (
        <span key={w} className={`rotator-word ${n === i ? "on" : ""}`} aria-hidden={n !== i}>
          {w}
        </span>
      ))}
    </span>
  );
}
