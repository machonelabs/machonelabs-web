"use client";

import { useEffect, useRef } from "react";

/**
 * Last page: the company name, written big. Letters rise in one by one,
 * a jet streaks across leaving a contrail, then a light sweep runs over the name.
 */
export function Finale({ kicker, children }: { kicker: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const play = () => {
      el.classList.remove("go");
      void el.offsetWidth;
      el.classList.add("go");
    };
    if (document.documentElement.classList.contains("paged")) {
      const onChange = (e: Event) => {
        const d = (e as CustomEvent<{ el: HTMLElement; dir: number }>).detail;
        if (d.el.contains(el)) {
          if (d.dir > 0) play();
          else el.classList.add("go", "instant");
        } else el.classList.remove("go", "instant");
      };
      window.addEventListener("pager:change", onChange);
      return () => window.removeEventListener("pager:change", onChange);
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (play(), io.disconnect()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const line = (text: string, offset: number, cls: string) => (
    <span className={`wm-line ${cls}`} aria-hidden="true">
      {[...text].map((ch, i) => (
        <span key={i} className="wm-l">
          <span style={{ "--i": i + offset } as React.CSSProperties}>{ch === " " ? " " : ch}</span>
        </span>
      ))}
    </span>
  );

  return (
    <section ref={ref} className="finale" aria-labelledby="finale-title">
      <svg className="finale-flight" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path className="finale-trail" d="M-20 190 C 300 180, 600 120, 1140 40" pathLength={1} />
        <g className="finale-jet">
          {/* The Mach One Labs mark: arrowhead with its shock lines, nose on the trail */}
          <g transform="scale(1.35) translate(-58 -32)">
            <path className="fj-shock" d="M58 32 L6 4 M58 32 L6 60" strokeWidth="2.5" opacity="0.4" />
            <path className="fj-shock" d="M58 32 L8 11 M58 32 L8 53" strokeWidth="3" opacity="0.85" />
            <path className="fj-head" d="M60 32 L26 20 L33 32 L26 44 Z" />
          </g>
        </g>
      </svg>
      <div className="wrap finale-inner">
        <p className="finale-kicker">{kicker}</p>
        <h2 id="finale-title" className="wordmark">
          <span className="sr-only">Mach One Labs</span>
          {line("MACH ONE", 0, "wm-solid")}
          {line("LABS", 8, "wm-outline")}
        </h2>
        {children}
      </div>
    </section>
  );
}
