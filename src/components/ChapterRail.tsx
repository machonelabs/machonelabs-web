"use client";

import { useEffect, useState } from "react";

/**
 * Desktop-only chapter tracker. Shows where you are in the story and lets
 * you jump between chapters. Appears after the hero, hides at the footer.
 */
export function ChapterRail({ chapters, label }: { chapters: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const els = chapters.map((c) => document.getElementById(c.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.5;
      let idx = -1;
      els.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > 0) idx = i;
      });
      const last = els[els.length - 1].getBoundingClientRect();
      if (last.bottom < window.innerHeight * 0.4) idx = -1; // past the story: hide
      setActive(idx);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters]);

  return (
    <nav className={`rail ${active >= 0 ? "is-on" : ""}`} aria-label={label}>
      <ol>
        {chapters.map((c, i) => (
          <li key={c.id} className={i === active ? "is-active" : i < active ? "is-done" : ""}>
            <a href={`#${c.id}`} aria-current={i === active ? "step" : undefined}>
              <span className="rail-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="rail-label">{c.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
