"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  { at: 0.06, tag: "01 · Design", title: "Design", text: "A free call, a clear written plan and real designs you can click through before any code is written." },
  { at: 0.36, tag: "02 · Build", title: "Build", text: "Front end, back end, cloud and AI, all in-house. You get a live preview link and a demo every week." },
  { at: 0.64, tag: "03 · Test", title: "Test", text: "Real devices, real use cases, speed and security checks. Launch day should feel boring." },
  { at: 0.92, tag: "04 · Ship", title: "Ship", text: "We launch, hand you the keys and keep improving it with you. You own all of it." },
];

const PATH = "M20 250 C 160 250, 200 110, 330 130 S 520 270, 640 180 S 820 40, 980 50";

export function FlightPath() {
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
    setPts(STEPS.map((s) => {
      const q = path.getPointAtLength(total * s.at);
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
            <span className="eyebrow">How we work</span>
            <h2 id="process-title" className="h2">
              From idea to launch in <span className="accent">weeks, not months.</span>
            </h2>
          </div>
          <p className="muted narrow">
            One small team from first sketch to launch, so you always talk to the people building your project.
          </p>
        </div>
        <div className="wrap flight-map">
          <svg viewBox="0 0 1000 300" className="flight-svg" aria-hidden="true">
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
        </div>
        <ol className="wrap flight-steps">
          {STEPS.map((s) => (
            <li key={s.title} className={`flight-step ${p >= s.at - 0.04 ? "on" : ""}`}>
              <span className="tag">{s.tag}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
