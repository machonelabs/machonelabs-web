"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/i18n/types";
import { ScrollText } from "@/components/ScrollText";

const AT = [0.14, 0.38, 0.62, 0.86];

/** Where each step sits on the trail (viewBox units) and which side its label goes. */
const WP = [
  { x: 187, y: 315, side: "above" },
  { x: 476, y: 169, side: "below" },
  { x: 778, y: 257, side: "above" },
  { x: 1041, y: 107, side: "above" },
] as const;
const VB = { w: 1200, h: 400 };

const PATH = "M0 340 C 150 340, 210 310, 300 265 S 470 130, 600 170 S 800 320, 900 240 C 1000 160, 1080 40, 1200 8";

export function FlightPath({ t, chapter, statement }: { t: Dict["process"]; chapter?: React.ReactNode; statement?: string }) {
  const STEPS = t.steps.map((s, i) => ({ ...s, at: AT[i] }));
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const [p, setP] = useState(0);
  const [pts, setPts] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const plane = planeRef.current;
    if (!section || !path || !plane) return;
    const total = path.getTotalLength();
    setPts(AT.map((at) => {
      const q = path.getPointAtLength(total * at);
      return { x: q.x, y: q.y };
    }));
    let raf = 0;

    const place = (prog: number) => {
      const len = Math.max(0.001, total * prog);
      const pt = path.getPointAtLength(len);
      const ahead = path.getPointAtLength(Math.min(total, len + 2));
      const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI;
      plane.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${angle})`);
    };

    if (document.documentElement.classList.contains("paged")) {
      let tween = 0;
      let shown = 0;
      const run = (to: number, dur: number, delay: number) => {
        cancelAnimationFrame(tween);
        const from = shown;
        const t0 = performance.now() + delay;
        const tick = (now: number) => {
          const k = Math.min(1, Math.max(0, (now - t0) / dur));
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          shown = from + (to - from) * e;
          setP(shown);
          place(shown);
          if (k < 1) tween = requestAnimationFrame(tick);
        };
        tween = requestAnimationFrame(tick);
      };
      setP(0);
      place(0);
      const onChange = (e: Event) => {
        const { el, dir } = (e as CustomEvent<{ el: HTMLElement; dir: number }>).detail;
        if (el.contains(section)) run(1, dir > 0 ? 2200 : 1, dir > 0 ? 350 : 0);
        else if (shown > 0) run(0, 10, 1100);
      };
      window.addEventListener("pager:change", onChange);
      return () => {
        cancelAnimationFrame(tween);
        window.removeEventListener("pager:change", onChange);
      };
    }

    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const range = r.height - window.innerHeight;
      const prog = range > 0 ? Math.min(1, Math.max(0, -r.top / range)) : 1;
      setP(prog);
      place(prog);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="process" ref={sectionRef} className="flight" aria-labelledby="process-title">
      <div className="flight-sticky">
        <div className="wrap flight-head">
          <div>
            {chapter ?? <span className="eyebrow">{t.eyebrow}</span>}
            {statement ? (
              <ScrollText as="h2" id="process-title" text={statement} className="statement" />
            ) : (
              <h2 id="process-title" className="h2">
                {t.h} <span className="accent">{t.hAccent}</span>
              </h2>
            )}
          </div>
          <p className="muted narrow">{t.sub}</p>
        </div>
        <div className="wrap flight-map">
          <svg viewBox={`0 0 ${VB.w} ${VB.h}`} className="flight-svg" aria-hidden="true" preserveAspectRatio="none">
            <path ref={pathRef} d={PATH} className="flight-track" />
            <path d={PATH} className="flight-progress" pathLength={1} style={{ strokeDashoffset: 1 - p }} />
            {pts.map((pt, i) => {
              const s = STEPS[i];
              const on = p >= s.at - 0.04;
              return (
                <g key={s.title} className={`waypoint ${on ? "on" : ""}`} transform={`translate(${pt.x} ${pt.y})`}>
                  <circle r="16" className="wp-ring" />
                  <circle r="5" className="wp-dot" />
                </g>
              );
            })}
            <g ref={planeRef} className="flight-plane">
              <path d="M16 0 L-12 -10 L-6 0 L-12 10 Z" />
            </g>
          </svg>
          <ol className="flight-steps">
            {STEPS.map((st, i) => (
              <li
                key={st.title}
                className={`flight-step side-${WP[i].side} ${p >= st.at - 0.04 ? "on" : ""}`}
                style={{ left: `${(WP[i].x / VB.w) * 100}%`, top: `${(WP[i].y / VB.h) * 100}%` }}
              >
                <span className="tag">{st.tag}</span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
