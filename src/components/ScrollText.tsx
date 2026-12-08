"use client";

import { useRef, type ElementType } from "react";
import { useScrub } from "./scrub";

/**
 * A sentence that lights up word by word as you read down the page.
 * Wrap words in *asterisks* to light them in the accent colour.
 * Unlit words stay readable (≥ 3:1 contrast), so nothing is ever hidden.
 */
export function ScrollText({
  text,
  as: Tag = "p",
  id,
  className = "",
  start = 0.88,
  end = 0.3,
}: {
  text: string;
  as?: ElementType;
  id?: string;
  className?: string;
  start?: number;
  end?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useScrub(ref, start, end);

  const tokens: { w: string; accent: boolean }[] = [];
  let accent = false;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let w = raw;
    const opens = w.startsWith("*");
    if (opens) {
      accent = true;
      w = w.slice(1);
    }
    const closes = w.includes("*");
    w = w.replace(/\*/g, "");
    tokens.push({ w, accent });
    if (closes) accent = false;
  }
  const plain = tokens.map((t) => t.w).join(" ");

  return (
    <Tag ref={ref} id={id} className={`scroll-text ${className}`} style={{ "--n": tokens.length } as React.CSSProperties}>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {tokens.map((t, i) => (
          <span key={i}>
            <span className={t.accent ? "st-w st-accent" : "st-w"} style={{ "--i": i } as React.CSSProperties}>
              {t.w}
            </span>
            {i < tokens.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </Tag>
  );
}
