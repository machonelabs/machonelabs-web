"use client";

import { useRef } from "react";
import type { Dict } from "@/i18n/types";
import { Chapter } from "@/components/Chapter";
import { Reveal } from "@/components/Reveal";
import { useScrub } from "@/components/scrub";
import { ScrollText } from "@/components/ScrollText";

/** Chapter 5: each "today" row turns into its "with us" version as you scroll. */
export function BeforeAfter({ t, label, statement }: { t: Dict["story"]["change"]; label: string; statement: string }) {
  return (
    <section id="change" className="section story-change" aria-labelledby="change-title">
      <div className="wrap">
        <Reveal className="section-head">
          <Chapter n={5} label={label} />
          <ScrollText as="h2" id="change-title" text={statement} className="statement" />
        </Reveal>
        <div className="ba-head" aria-hidden="true">
          <span>{t.before}</span>
          <span />
          <span className="ba-head-after">{t.after}</span>
        </div>
        <ol className="ba-list">
          {t.rows.map((r) => (
            <Row key={r.before} before={r.before} after={r.after} labels={t} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function Row({ before, after, labels }: { before: string; after: string; labels: { before: string; after: string } }) {
  const ref = useRef<HTMLLIElement>(null);
  useScrub(ref, 0.86, 0.46);
  return (
    <li ref={ref} className="ba-row">
      <p className="ba-before">
        <span className="sr-only">{labels.before}: </span>
        {before}
      </p>
      <svg className="ba-arrow" viewBox="0 0 64 24" aria-hidden="true" focusable="false">
        <path d="M2 12 H58 M50 4 L58 12 L50 20" pathLength={1} />
      </svg>
      <p className="ba-after">
        <span className="sr-only">{labels.after}: </span>
        {after}
      </p>
    </li>
  );
}
