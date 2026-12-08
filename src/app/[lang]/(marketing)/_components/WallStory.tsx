"use client";

import { useRef } from "react";
import type { Dict } from "@/i18n/types";
import { Chapter } from "@/components/Chapter";
import { ScrollText } from "@/components/ScrollText";
import { useScrub } from "@/components/scrub";

/** Chapter 1: the problem every growing business runs into. */
export function WallStory({ t, label }: { t: Dict["story"]["wall"]; label: string }) {
  return (
    <section id="wall" className="section story-wall" aria-labelledby="wall-title">
      <div className="wrap">
        <Chapter n={1} label={label} />
        <ScrollText as="h2" id="wall-title" text={t.statement} className="statement" />
        <ol className="beats">
          {t.beats.map((b, i) => (
            <Beat key={b.title} i={i} title={b.title} text={b.text} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Beat({ i, title, text }: { i: number; title: string; text: string }) {
  const ref = useRef<HTMLLIElement>(null);
  useScrub(ref, 0.96 - i * 0.07, 0.58 - i * 0.07);
  return (
    <li ref={ref} className="beat glass-card">
      <BeatArt i={i} />
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}

/** Line drawings that sketch themselves as each card scrolls in. */
function BeatArt({ i }: { i: number }) {
  return (
    <svg className="beat-art" viewBox="0 0 160 90" aria-hidden="true" focusable="false">
      {i === 0 && (
        <>
          {/* clock over a pile of paperwork */}
          <rect className="draw soft" x="18" y="52" width="58" height="26" rx="4" pathLength={1} />
          <rect className="draw soft" x="26" y="44" width="58" height="26" rx="4" pathLength={1} />
          <circle className="draw" cx="112" cy="42" r="28" pathLength={1} />
          <path className="draw" d="M112 24 V42 L126 50" pathLength={1} />
          <path className="draw accent" d="M112 14 a28 28 0 0 1 26 18" pathLength={1} />
        </>
      )}
      {i === 1 && (
        <>
          {/* website with visitors walking out */}
          <rect className="draw" x="14" y="12" width="92" height="66" rx="8" pathLength={1} />
          <path className="draw soft" d="M14 26 H106" pathLength={1} />
          <path className="draw soft" d="M28 42 H72 M28 54 H60" pathLength={1} />
          <rect className="draw soft" x="28" y="62" width="30" height="8" rx="4" pathLength={1} />
          <path className="draw accent" d="M86 48 C112 48 120 36 146 36 M138 28 L146 36 L138 44" pathLength={1} />
        </>
      )}
      {i === 2 && (
        <>
          {/* apps that don't connect */}
          <rect className="draw" x="12" y="30" width="34" height="34" rx="9" pathLength={1} />
          <rect className="draw" x="63" y="10" width="34" height="34" rx="9" pathLength={1} />
          <rect className="draw" x="114" y="40" width="34" height="34" rx="9" pathLength={1} />
          <path className="draw soft dashed" d="M46 44 L56 36 M70 46 L66 50 M97 34 L106 44 M110 52 L114 54" pathLength={1} />
          <path className="draw accent" d="M54 54 l8 8 m0 -8 l-8 8 M100 60 l8 8 m0 -8 l-8 8" pathLength={1} />
        </>
      )}
    </svg>
  );
}
