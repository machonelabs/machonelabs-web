"use client";

import { useEffect, useRef, type ReactNode } from "react";

type After = { kicker: string; title: string; text: string };

/** True when WebGL runs on real graphics hardware (not a software rasteriser). */
function hasGpu() {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/**
 * Pinned, full-screen hero. The headline sits over a live 3D sky; scrolling
 * plays the story (accelerate → sound barrier → streak off) and then reveals
 * the follow-up line. three.js loads right after the page becomes interactive;
 * until then (and without WebGL) a painted sky gradient stands in.
 */
export function HeroSky({ children, after, label, hint }: { children: ReactNode; after: After; label: string; hint: string }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  // Scroll progress → CSS variable (text fades) + ref (3D scene).
  useEffect(() => {
    const sec = section.current;
    const st = stage.current;
    if (!sec || !st) return;
    let frame = 0;
    let phase = "";
    const apply = (p: number) => {
      progress.current = p;
      st.style.setProperty("--p", p.toFixed(4));
      const next = p < 0.22 ? "cruise" : p < 0.55 ? "boost" : "after";
      if (next !== phase) {
        phase = next;
        st.dataset.phase = next;
      }
    };

    // Paged mode: the first scroll plays the sound-barrier moment as one step.
    if (document.documentElement.classList.contains("paged")) {
      let tween = 0;
      const AFTER = 0.8;
      const onStep = (e: Event) => {
        const d = (e as CustomEvent<{ index: number; step: number; instant?: boolean }>).detail;
        if (d.index !== 0) return;
        const from = progress.current;
        const to = d.step > 0 ? AFTER : 0;
        cancelAnimationFrame(tween);
        if (d.instant) return apply(to);
        const dur = to > from ? 2000 : 1100;
        const t0 = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          const e2 = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          apply(from + (to - from) * e2);
          if (k < 1) tween = requestAnimationFrame(tick);
        };
        tween = requestAnimationFrame(tick);
      };
      apply(0);
      window.addEventListener("pager:step", onStep);
      return () => {
        cancelAnimationFrame(tween);
        window.removeEventListener("pager:step", onStep);
      };
    }

    const update = () => {
      frame = 0;
      const r = sec.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      apply(Math.min(1, Math.max(0, -r.top / total)));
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
  }, []);

  // 3D scene.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    // Only download three.js when there's a real GPU to run it.
    if (!hasGpu()) {
      section.current?.setAttribute("data-still", "");
      return;
    }
    const boot = () =>
      import("./scene")
        .then(({ createSky, TUNE }) => {
          // Live composition tuning on preview builds: add ?tune to the URL.
          if (location.search.includes("tune") && !location.hostname.endsWith("machonelabs.com")) {
            (window as unknown as { __sky: typeof TUNE }).__sky = TUNE;
          }
          return createSky(el, {
            reduced,
            getProgress: () => progress.current,
            onBoom: () => {
              const f = flash.current;
              if (!f) return;
              f.classList.remove("go");
              void f.offsetWidth; // restart the animation
              f.classList.add("go");
            },
          });
        })
        .then(({ dispose: d, still }) => {
          if (cancelled) d();
          else {
            dispose = d;
            el.classList.add("is-ready");
            // Without a GPU the sky is a still image, so drop the scroll pinning.
            if (still && !reduced) section.current?.setAttribute("data-still", "");
          }
        })
        .catch(() => {
          /* no WebGL: the painted sky stays */
        });
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(boot, { timeout: 1500 });
    else setTimeout(boot, 200);
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <section ref={section} className="sky-hero" aria-labelledby="hero-title">
      <div ref={stage} className="sky-stage" data-phase="cruise">
        <div className="sky-paint" aria-hidden="true" />
        <canvas ref={canvas} className="sky-canvas" role="img" aria-label={label} />
        <div ref={flash} className="sky-flash" aria-hidden="true" />
        <div className="sky-scrim" aria-hidden="true" />
        <div className="wrap sky-copy">{children}</div>
        <div className="wrap sky-after">
          <p className="sky-kicker">{after.kicker}</p>
          <p className="sky-after-title">{after.title}</p>
          <p className="sky-after-text">{after.text}</p>
        </div>
        <p className="sky-hint" aria-hidden="true">
          <span>{hint}</span>
          <i />
        </p>
      </div>
    </section>
  );
}
