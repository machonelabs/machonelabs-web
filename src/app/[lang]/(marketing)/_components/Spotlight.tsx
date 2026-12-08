"use client";

import type { PointerEvent, ReactNode } from "react";

/** Gives every .card inside a soft light that follows the cursor. */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const card = (e.target as HTMLElement).closest<HTMLElement>(".card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - r.left}px`);
    card.style.setProperty("--y", `${e.clientY - r.top}px`);
  }
  return (
    <div className={className} onPointerMove={onMove}>
      {children}
    </div>
  );
}
