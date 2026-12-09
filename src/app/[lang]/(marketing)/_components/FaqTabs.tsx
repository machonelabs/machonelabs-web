"use client";

import { useId, useRef, useState } from "react";

/**
 * FAQ as a question picker: numbered questions on the left, the answer
 * large on the right. Keyboard: arrow keys move between questions.
 */
export function FaqTabs({ items }: { items: { q: string; a: string }[] }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const pad = (n: number) => String(n + 1).padStart(2, "0");

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % items.length;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + items.length) % items.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    e.stopPropagation(); // don't change page
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="faq-tabs">
      <div className="faq-qs" role="tablist" aria-orientation="vertical">
        {items.map((f, i) => (
          <button
            key={f.q}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-t${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-p`}
            tabIndex={i === active ? 0 : -1}
            className={`faq-q ${i === active ? "is-active" : ""}`}
            onClick={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="faq-q-n">{pad(i)}</span>
            <span className="faq-q-t">{f.q}</span>
            <span className="faq-q-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </div>
      <div className="faq-panel" role="tabpanel" id={`${base}-p`} aria-labelledby={`${base}-t${active}`} aria-live="polite">
        <span className="faq-panel-n" aria-hidden="true">
          {pad(active)}
        </span>
        <p key={active} className="faq-panel-q">
          {items[active].q}
        </p>
        <p key={`a${active}`} className="faq-panel-a">
          {items[active].a}
        </p>
      </div>
    </div>
  );
}
