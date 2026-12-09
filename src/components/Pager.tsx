"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PAGED_QUERY } from "@/lib/paged";
import { fillScrub, playScrub, resetScrub, setPagedScrub } from "./scrub";

type UI = { scroll: string; next: string; top: string; page: string; nav: string };

/**
 * Box digits for the page number: drawn on a 60×100 grid from square-cornered
 * bars, so every number is a crisp rectangle; the zero carries a slash.
 */
const BAR = 18;
const R = {
  top: [0, 0, 60, BAR],
  mid: [0, 41, 60, BAR],
  bot: [0, 100 - BAR, 60, BAR],
  lu: [0, 0, BAR, 59],
  ll: [0, 41, BAR, 59],
  ru: [60 - BAR, 0, BAR, 59],
  rl: [60 - BAR, 41, BAR, 59],
} as const;
const rect = ([x, y, w, h]: readonly number[]) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const DIGITS: string[] = [
  [R.top, R.bot, R.lu, R.ll, R.ru, R.rl].map(rect).join("") + "M35.9 15.7L48.1 20.3L24.1 84.3L11.9 79.7Z",
  [[21, 0, BAR, 100], [7, 0, 20, BAR], [7, 100 - BAR, 46, BAR]].map(rect).join(""),
  [R.top, R.ru, R.mid, R.ll, R.bot].map(rect).join(""),
  [R.top, R.mid, R.bot, R.ru, R.rl].map(rect).join(""),
  [R.lu, R.mid, R.ru, R.rl].map(rect).join(""),
  [R.top, R.lu, R.mid, R.rl, R.bot].map(rect).join(""),
  [R.top, R.lu, R.ll, R.mid, R.rl, R.bot].map(rect).join(""),
  [R.top, R.ru, R.rl].map(rect).join(""),
  [R.top, R.mid, R.bot, R.lu, R.ll, R.ru, R.rl].map(rect).join(""),
  [R.top, R.lu, R.mid, R.ru, R.rl, R.bot].map(rect).join(""),
];
function BoxDigit({ n }: { n: number }) {
  return (
    <svg className="box-digit" viewBox="0 0 60 100" aria-hidden="true" focusable="false">
      <path d={DIGITS[n]} fill="currentColor" />
    </svg>
  );
}

const PAGE_MS = 820; // page slide

/** Blocks that play in, one after another, when a page arrives from below. */
const PLAY_IN = [
  ".chapter",
  ".statement",
  ".section-head > *",
  ".flight-head p",
  ".beats > li",
  ".bento > *",
  ".calc",
  ".flight-map",
  ".ba-head",
  ".ba-row",
  ".promises > li",
  ".faq-q",
  ".faq-panel",
  ".cta-inner > *",
  ".footer-grid > *",
  ".footer-bottom",
].join(",");
const STEP_MS = 1700; // in-page step (the hero's sound-barrier moment)

/**
 * Full-screen pager: one scroll, swipe or key press moves exactly one page.
 * Pages can hold several "steps" (data-steps) that play before moving on.
 * On phones and with reduced motion it falls back to normal scrolling, and the
 * page counter and scroll cue simply follow along.
 */
export function Pager({ children, ui }: { children: ReactNode; ui: UI }) {
  const pagerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [labels, setLabels] = useState<string[]>([]);
  const [paged, setPaged] = useState(false);
  const api = useRef<{ go: (i: number) => void }>({ go: () => {} });

  useEffect(() => {
    const pager = pagerRef.current;
    const track = trackRef.current;
    if (!pager || !track) return;
    const pages = [...track.querySelectorAll<HTMLElement>(".pages > .page")];
    setLabels(pages.map((p) => p.dataset.label ?? ""));

    const mq = window.matchMedia(PAGED_QUERY);
    const isPaged = document.documentElement.classList.contains("paged");
    // Crossing the breakpoint (e.g. rotating a tablet) swaps layouts cleanly.
    const onMq = () => {
      if (mq.matches !== isPaged) window.location.reload();
    };
    mq.addEventListener("change", onMq);
    setPaged(isPaged);

    // ---------- Normal scrolling (phones, reduced motion) ----------
    if (!isPaged) {
      let frame = 0;
      const update = () => {
        frame = 0;
        const mid = window.innerHeight * 0.5;
        let idx = 0;
        pages.forEach((p, i) => {
          if (p.getBoundingClientRect().top <= mid) idx = i;
        });
        setIndex(idx);
      };
      const onScroll = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      api.current.go = (i) => pages[i]?.scrollIntoView({ behavior: "smooth" });
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        mq.removeEventListener("change", onMq);
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(frame);
      };
    }

    // ---------- Paged mode ----------
    setPagedScrub(true);
    let current = 0;

    // Number the blocks on each page so they can cascade in.
    pages.forEach((page) => {
      let k = 0;
      page.querySelectorAll<HTMLElement>(PLAY_IN).forEach((el) => {
        if (el.parentElement?.closest(".pa")) return;
        el.classList.add("pa");
        el.style.setProperty("--k", String(Math.min(k++, 14)));
      });
    });

    // Every page fits one screen: scale content down if it would overflow.
    const fit = () => {
      pages.forEach((page) => {
        const inner = page.querySelector<HTMLElement>(".page-inner");
        const sc = page.querySelector<HTMLElement>(".page-scroll");
        if (!inner || !sc) return;
        inner.style.removeProperty("zoom");
        const cs = getComputedStyle(sc);
        const avail = sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        const need = inner.offsetHeight;
        if (need > avail) inner.style.setProperty("zoom", String(Math.max(0.6, avail / need)));
      });
    };
    fit();
    document.fonts?.ready.then(fit);
    const steps = pages.map((p) => Math.max(1, Number(p.dataset.steps) || 1));
    const step = pages.map(() => 0);
    let unlockAt = 0;

    const emit = (name: string, detail: object) => window.dispatchEvent(new CustomEvent(name, { detail }));

    const place = (instant = false) => {
      track.style.transition = instant ? "none" : "";
      track.style.transform = `translate3d(0, ${-pages[current].offsetTop}px, 0)`;
      pages.forEach((p, i) => {
        p.classList.toggle("is-active", i === current);
        p.classList.toggle("is-above", i < current);
        p.classList.toggle("is-below", i > current);
      });
      if (instant) void track.offsetHeight;
    };

    const go = (target: number, opts: { instant?: boolean; fromBelow?: boolean } = {}) => {
      const dir = target > current ? 1 : -1;
      const next = Math.max(0, Math.min(pages.length - 1, target));
      if (next === current && !opts.instant) return;
      const prev = current;
      const prevEl = pages[prev];
      current = next;
      const el = pages[next];
      // Arriving from below shows the end of the page (and the last step).
      const fromBelow = opts.fromBelow ?? next < prev;
      const scroller = el.querySelector<HTMLElement>(".page-scroll");
      if (scroller) scroller.scrollTop = fromBelow ? scroller.scrollHeight : 0;
      if (fromBelow && steps[next] > 1 && step[next] !== steps[next] - 1) {
        step[next] = steps[next] - 1;
        emit("pager:step", { index: next, step: step[next], instant: true });
      }
      // Content plays in only on the way down; on the way up it's already there.
      const down = dir > 0 && !opts.instant;
      el.classList.toggle("play", down);
      if (!down) fillScrub(el);
      place(opts.instant);
      setIndex(next);
      emit("pager:change", { index: next, prev, el, dir: down ? 1 : -1 });
      if (down) window.setTimeout(() => playScrub(el), 260);
      if (prev !== next)
        window.setTimeout(() => {
          if (current === prev) return;
          resetScrub(prevEl);
          prevEl.classList.remove("play");
        }, PAGE_MS);
      unlockAt = performance.now() + (opts.instant ? 0 : PAGE_MS + 40);
    };
    api.current.go = (i) => go(i);

    const move = (dir: 1 | -1) => {
      if (performance.now() < unlockAt) return;
      const s = step[current];
      if (dir > 0 && s < steps[current] - 1) {
        step[current] = s + 1;
        emit("pager:step", { index: current, step: s + 1 });
        unlockAt = performance.now() + STEP_MS;
        return;
      }
      if (dir < 0 && s > 0) {
        step[current] = s - 1;
        emit("pager:step", { index: current, step: s - 1 });
        unlockAt = performance.now() + STEP_MS * 0.7;
        return;
      }
      go(current + dir);
    };

    /** Can the page's own content still scroll in this direction? */
    const innerCanScroll = (dir: number): HTMLElement | null => {
      if (dir) return null; // pages are scaled to fit, so there's nothing to scroll inside
      const sc = pages[current].querySelector<HTMLElement>(".page-scroll");
      if (!sc || sc.scrollHeight <= sc.clientHeight + 2) return null;
      if (dir > 0 && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2) return sc;
      if (dir < 0 && sc.scrollTop > 2) return sc;
      return null;
    };

    // Wheel / trackpad: one gesture = one page. Inertia from the same gesture is ignored.
    let lastWheel = 0;
    let lastAbs = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch-zoom
      const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : 0;
      const now = performance.now();
      const abs = Math.abs(dy);
      const fresh = now - lastWheel > 170 || abs > lastAbs * 1.6 + 6;
      lastWheel = now;
      lastAbs = abs;
      if (!dy) return;
      const dir = dy > 0 ? 1 : -1;
      if (innerCanScroll(dir)) return; // let the page scroll its own content first
      e.preventDefault();
      if (fresh && abs > 2) move(dir);
    };

    // Keyboard
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable=true]") || t.isContentEditable)) return;
      let dir: 1 | -1 | 0 = 0;
      if (["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) dir = 1;
      else if (["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) dir = -1;
      else if (e.key === "Home") {
        e.preventDefault();
        return go(0);
      } else if (e.key === "End") {
        e.preventDefault();
        return go(pages.length - 1);
      }
      if (!dir) return;
      if (e.key === " " && t?.closest("button, a, summary")) return;
      const sc = innerCanScroll(dir);
      e.preventDefault();
      if (sc) sc.scrollBy({ top: dir * sc.clientHeight * 0.6, behavior: "smooth" });
      else move(dir);
    };

    // Touch (tablets in landscape)
    let startY = 0;
    let startScroll: HTMLElement | null = null;
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      startScroll = pages[current].querySelector<HTMLElement>(".page-scroll");
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = startY - e.touches[0].clientY;
      if (!innerCanScroll(dy > 0 ? 1 : -1)) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 45) return;
      const dir = dy > 0 ? 1 : -1;
      if (startScroll && innerCanScroll(dir)) return;
      move(dir);
    };

    // In-page links (#services, /en#faq) jump to the page that holds them.
    const pageOf = (el: Element | null) => {
      const p = el?.closest(".page");
      const i = p ? pages.indexOf(p as HTMLElement) : -1;
      return i;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.replace(/\/$/, "") !== location.pathname.replace(/\/$/, "")) return;
      // A link to this page itself (the logo) flies back to the first page.
      if (!url.hash) {
        e.preventDefault();
        e.stopPropagation();
        history.replaceState(null, "", url.pathname + url.search);
        unlockAt = 0;
        go(0);
        return;
      }
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      const i = target ? Math.max(0, pageOf(target)) : 0;
      e.preventDefault();
      history.replaceState(null, "", url.hash);
      unlockAt = 0;
      go(i);
    };

    // Keyboard users tabbing into another page are taken to it.
    const onFocus = (e: FocusEvent) => {
      const i = pageOf(e.target as Element);
      if (i >= 0 && i !== current) go(i);
      pager.scrollTop = 0;
    };
    const onPagerScroll = () => {
      if (pager.scrollTop) pager.scrollTop = 0;
    };
    const onResize = () => {
      fit();
      place(true);
    };
    const onHash = () => {
      const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (target) {
        unlockAt = 0;
        go(Math.max(0, pageOf(target)));
      }
    };
    window.addEventListener("hashchange", onHash);

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("click", onClick, true);
    pager.addEventListener("focusin", onFocus);
    pager.addEventListener("scroll", onPagerScroll);
    window.addEventListener("resize", onResize);

    const hashTarget = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    const startAt = hashTarget ? Math.max(0, pageOf(hashTarget)) : 0;
    current = startAt;
    place(true);
    setIndex(startAt);
    emit("pager:change", { index: startAt, prev: -1, el: pages[startAt], dir: -1 });
    fillScrub(pages[startAt]);

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("click", onClick, true);
      pager.removeEventListener("focusin", onFocus);
      pager.removeEventListener("scroll", onPagerScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onHash);
      setPagedScrub(false);
    };
  }, []);

  // First two pages: header blends into the scene instead of standing out.
  useEffect(() => {
    const root = document.documentElement;
    if (index < 2) root.dataset.intro = "";
    else delete root.dataset.intro;
    return () => {
      delete root.dataset.intro;
    };
  }, [index]);

  const goTo = useCallback((i: number) => api.current.go(i), []);
  const total = Math.max(0, labels.length - 1);
  const last = index >= total && total > 0;
  const pad = (n: number) => String(n).padStart(2, "0");
  const digits = pad(index).split("").map(Number);

  return (
    <>
      <div ref={pagerRef} className="pager">
        <div ref={trackRef} className="pager-track">
          {children}
        </div>
      </div>

      {/* Right: rolling page number + page dots */}
      <nav className={`page-index ${index > 0 ? "is-past-hero" : ""} ${index < 2 ? "is-intro" : ""}`} aria-label={ui.nav}>
        <div className="pi-head" aria-hidden="true">
          <span className="pi-label">
            <span key={index}>{labels[index]}</span>
          </span>
        </div>
        <span className="pi-num" aria-hidden="true">
          {digits.map((d, k) => (
            <span key={k} className="pi-digit">
              <span className="pi-strip" style={{ transform: `translateY(${-d * 10}%)` }}>
                {Array.from({ length: 10 }, (_, n) => (
                  <span key={n}>
                    <BoxDigit n={n} />
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
        <ol className="pi-dots">
          {labels.map((l, i) => (
            <li key={i}>
              <button
                type="button"
                className={i === index ? "is-active" : ""}
                aria-current={i === index ? "step" : undefined}
                aria-label={`${ui.page} ${pad(i)}: ${l}`}
                onClick={() => goTo(i)}
              />
            </li>
          ))}
        </ol>
      </nav>

      {/* Left: scroll cue + journey progress */}
      <div className={`scroll-cue ${paged ? "is-paged" : ""} ${last ? "is-last" : ""}`}>
        <span className="sc-progress" aria-hidden="true">
          <span style={{ transform: `scaleY(${total ? index / total : 0})` }} />
        </span>
        {last ? (
          <button type="button" className="sc-top" onClick={() => goTo(0)}>
            <span aria-hidden="true">↑</span> {ui.top}
          </button>
        ) : (
          <button type="button" className="sc-next" onClick={() => goTo(index + 1)} aria-label={`${ui.next}: ${labels[index + 1] ?? ""}`}>
            <span className="sc-mouse" aria-hidden="true">
              <i />
            </span>
            <span className="sc-text" aria-hidden="true">
              {ui.scroll}
            </span>
            <span className="sc-chev" aria-hidden="true">
              <i />
              <i />
            </span>
            <span className="sc-upnext" aria-hidden="true">
              <small>{ui.next}</small>
              <span key={index}>{labels[index + 1]}</span>
            </span>
          </button>
        )}
      </div>
    </>
  );
}
