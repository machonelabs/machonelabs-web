"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";
import { site } from "@/lib/site";
import type { Dict } from "@/i18n/types";

type T = Dict["start"];
type Step = "intro" | "name" | "type" | "week" | "wand" | "reco" | "time" | "budget" | "contact" | "done";
const FLOW: Step[] = ["intro", "name", "type", "week", "wand", "reco", "time", "budget", "contact", "done"];
const SOLUTIONS = ["website", "app", "automation", "agent", "saas"] as const;
type Sol = (typeof SOLUTIONS)[number];

const EASE = [0.22, 1, 0.36, 1] as const;
const card: Variants = {
  enter: (d: number) => ({ opacity: 0, y: d * 56, filter: "blur(8px)" }),
  center: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6, ease: EASE } },
  exit: (d: number) => ({ opacity: 0, y: d * -40, filter: "blur(6px)", transition: { duration: 0.26, ease: [0.4, 0, 1, 1] } }),
};

/** Turn what they told us into a suggested plan. */
function recommend(type: string, week: string[], wand: string): Sol[] {
  const score: Record<Sol, number> = { website: 0, app: 0, automation: 0, agent: 0, saas: 0 };
  const add = (s: Sol, n = 1) => (score[s] += n);
  ({ business: () => add("website"), services: () => add("website"), startup: () => (add("saas"), add("app")), creator: () => (add("website"), add("agent")) } as Record<string, () => void>)[type]?.();
  for (const w of week) {
    if (w === "admin" || w === "followups") (add("automation", 2), add("agent", 2));
    if (w === "apps") add("automation", 2);
    if (w === "content") (add("agent", 2), add("automation"));
    if (w === "leads") add("website", 2);
    if (w === "smooth") (add("website"), add("app"));
  }
  ({ customers: () => add("website", 3), time: () => (add("automation", 3), add("agent", 2)), sell: () => (add("app", 3), add("website", 2)), launch: () => (add("saas", 3), add("app", 2)) } as Record<string, () => void>)[wand]?.();
  const ranked = [...SOLUTIONS].sort((a, b) => score[b] - score[a]).filter((s) => score[s] > 0);
  return ranked.slice(0, 2).length ? ranked.slice(0, 2) : ["website"];
}

export function StartFlow({ t }: { t: T }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [week, setWeek] = useState<string[]>([]);
  const [wand, setWand] = useState("");
  const [plan, setPlan] = useState<Sol[]>([]);
  const [time, setTime] = useState("");
  const [budget, setBudget] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  const step = FLOW[i];
  const first = name.trim().split(/\s+/)[0] || "";
  const hi = (s: string) => s.replace("{name}", first || "").replace(/\s+,/g, ",").replace(/,\s*\./, ".");

  const go = useCallback((d: 1 | -1) => {
    setDir(d);
    setI((n) => Math.min(FLOW.length - 1, Math.max(0, n + d)));
  }, []);

  // Build the suggested plan the moment they reach it.
  useEffect(() => {
    if (step === "reco" && plan.length === 0) setPlan(recommend(type, week, wand));
  }, [step, plan.length, type, week, wand]);

  useEffect(() => {
    if (step === "name") nameRef.current?.focus();
  }, [step]);

  const single = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    window.setTimeout(() => go(1), 280);
  };
  const toggle = (list: string[], setter: (v: string[]) => void, v: string) =>
    setter(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const canNext = useMemo(() => {
    switch (step) {
      case "name":
        return first.length > 0;
      case "week":
        return week.length > 0;
      case "reco":
        return plan.length > 0;
      default:
        return true;
    }
  }, [step, first, week, plan]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
      if (step === "contact") return;
      if (["intro", "name", "week", "reco"].includes(step) && canNext) {
        e.preventDefault();
        go(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, canNext, go]);

  const label = (list: { id: string; label: string }[], ids: string[] | string) =>
    (Array.isArray(ids) ? ids : [ids]).map((id) => list.find((o) => o.id === id)?.label ?? id).join(", ") || "-";

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const m = t.mail;
    const body = [
      `${m.name}: ${name}`,
      `${m.email}: ${email}`,
      `${m.company}: ${company || "-"}`,
      "",
      `${m.who}: ${label(t.types, type)}`,
      `${m.week}: ${label(t.weeks, week)}`,
      `${m.wand}: ${label(t.wands, wand)}`,
      `${m.plan}: ${plan.map((p) => t.solutions[p].title).join(", ")}`,
      `${m.timing}: ${label(t.times, time)}`,
      `${m.budget}: ${label(t.budgets, budget)}`,
      "",
      `${m.notes}: ${notes || "-"}`,
    ].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`${m.subject}: ${name}`)}&body=${encodeURIComponent(body)}`;
    go(1);
  }

  const progress = Math.round((i / (FLOW.length - 1)) * 100);
  const others = SOLUTIONS.filter((s) => !plan.includes(s));

  const renderOptions = ({
    opts,
    value,
    onPick,
    multi = false,
  }: {
    opts: { id: string; label: string; sub?: string }[];
    value: string | string[];
    onPick: (id: string) => void;
    multi?: boolean;
  }) => (
    <div className={`start-options ${opts.length > 4 ? "many" : ""} ${opts.every((o) => !o.sub) ? "compact" : ""}`}>
      {opts.map((o, n) => {
        const on = Array.isArray(value) ? value.includes(o.id) : value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            className={`start-option ${on ? "is-on" : ""}`}
            style={{ "--n": n } as React.CSSProperties}
            aria-pressed={on}
            onClick={() => onPick(o.id)}
          >
            <span>
              <b>{o.label}</b>
              {o.sub && <small>{o.sub}</small>}
            </span>
            <i aria-hidden="true">{multi ? "✓" : "→"}</i>
          </button>
        );
      })}
    </div>
  );

  const renderNav = ({ next = false }: { next?: boolean }) => (
    <div className="start-nav">
      {i > 0 && step !== "done" ? (
        <button type="button" className="btn btn-line" onClick={() => go(-1)}>
          {t.back}
        </button>
      ) : (
        <span />
      )}
      {next && (
        <button type="button" className="btn btn-dark btn-lg" disabled={!canNext} onClick={() => go(1)}>
          {t.next} <span aria-hidden="true">→</span>
        </button>
      )}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
    <div className="start">
      <div className="start-progress" aria-hidden="true">
        <motion.span
          initial={false}
          animate={{ scaleX: progress / 100 }}
          transition={{ type: "spring", stiffness: 140, damping: 22 }}
        />
      </div>
      <div className="start-stage">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
        <motion.section
          key={step}
          custom={dir}
          variants={card}
          initial="enter"
          animate="center"
          exit="exit"
          className="start-card"
          aria-live="polite"
        >
          {step === "intro" && (
            <>
              <p className="start-count">{t.intro.kicker}</p>
              <h1 className="start-q">{t.intro.title}</h1>
              <p className="start-hint">{t.intro.text}</p>
              <div className="start-nav">
                <button type="button" className="btn btn-dark btn-lg" onClick={() => go(1)}>
                  {t.intro.button} <span aria-hidden="true">→</span>
                </button>
              </div>
              <p className="start-tip">{t.intro.note}</p>
            </>
          )}

          {step === "name" && (
            <>
              <h1 className="start-q">
                <label htmlFor="start-name">{t.nameQ}</label>
              </h1>
              <input
                id="start-name"
                ref={nameRef}
                className="start-big-input"
                autoComplete="given-name"
                placeholder={t.namePh}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {renderNav({ next: true })}
              <p className="start-tip">{t.enter}</p>
            </>
          )}

          {step === "type" && (
            <>
              <h1 className="start-q">{hi(t.typeQ)}</h1>
              <p className="start-hint">{t.typeHint}</p>
              {renderOptions({ opts: t.types, value: type, onPick: single(setType) })}
              {renderNav({})}
            </>
          )}

          {step === "week" && (
            <>
              <h1 className="start-q">{t.weekQ}</h1>
              <p className="start-hint">{t.weekHint}</p>
              {renderOptions({ opts: t.weeks, value: week, onPick: (v) => toggle(week, setWeek, v), multi: true })}
              {renderNav({ next: true })}
            </>
          )}

          {step === "wand" && (
            <>
              <h1 className="start-q">{t.wandQ}</h1>
              <p className="start-hint">{t.wandHint}</p>
              {renderOptions({ opts: t.wands, value: wand, onPick: (v) => {
                  if (v !== wand) setPlan([]);
                  single(setWand)(v);
                } })}
              {renderNav({})}
            </>
          )}

          {step === "reco" && (
            <>
              <p className="start-count">{t.recoKicker}</p>
              <h1 className="start-q">{hi(t.recoQ)}</h1>
              <p className="start-hint">{t.recoHint}</p>
              <ul className="reco-list">
                {plan.map((p, n) => (
                  <li key={p} style={{ animationDelay: `${n * 90}ms` }}>
                    <button type="button" className="reco is-on" aria-pressed="true" onClick={() => setPlan(plan.filter((x) => x !== p))}>
                      <span className="reco-check" aria-hidden="true">
                        ✓
                      </span>
                      <span>
                        <b>{t.solutions[p].title}</b>
                        <small>{t.solutions[p].text}</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {others.length > 0 && (
                <>
                  <p className="reco-add">{t.recoAdd}</p>
                  <div className="reco-chips">
                    {others.map((p) => (
                      <button key={p} type="button" className="reco-chip" onClick={() => setPlan([...plan, p])}>
                        + {t.solutions[p].title}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {renderNav({ next: true })}
            </>
          )}

          {step === "time" && (
            <>
              <h1 className="start-q">{t.timeQ}</h1>
              {renderOptions({ opts: t.times, value: time, onPick: single(setTime) })}
              {renderNav({})}
            </>
          )}

          {step === "budget" && (
            <>
              <h1 className="start-q">{t.budgetQ}</h1>
              <p className="start-hint">{t.budgetHint}</p>
              {renderOptions({ opts: t.budgets, value: budget, onPick: single(setBudget) })}
              {renderNav({})}
            </>
          )}

          {step === "contact" && (
            <>
              <h1 className="start-q">{hi(t.contactQ)}</h1>
              <p className="start-hint">{t.contactHint}</p>
              <form className="start-form" onSubmit={submit}>
                <label>
                  {t.email}
                  <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </label>
                <label>
                  {t.company} <span className="opt">{t.optional}</span>
                  <input autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
                </label>
                <label>
                  {t.notes} <span className="opt">{t.optional}</span>
                  <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </label>
                <div className="start-nav">
                  <button type="button" className="btn btn-line" onClick={() => go(-1)}>
                    {t.back}
                  </button>
                  <button type="submit" className="btn btn-dark btn-lg">
                    {t.submit} <span aria-hidden="true">→</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {step === "done" && (
            <>
              <p className="start-badge">{t.badge}</p>
              <h1 className="start-q">{hi(t.doneTitle)}</h1>
              <p className="start-hint">{t.doneHint}</p>
              <ul className="start-ideas">
                {plan.map((p, n) => (
                  <li key={p} style={{ animationDelay: `${n * 90}ms` }}>
                    <span className="dot" aria-hidden="true" />
                    <div>
                      <b>{t.solutions[p].title}</b>
                      <p>{t.solutions[p].text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="start-next">
                <p>{t.nextText}</p>
                <div className="row-wrap">
                  <a href={site.bookingUrl} className="btn btn-dark btn-lg">
                    {t.book}
                  </a>
                  <a href={`mailto:${site.email}`} className="btn btn-line btn-lg">
                    {t.fallback} {site.email}
                  </a>
                </div>
              </div>
            </>
          )}
        </motion.section>
        </AnimatePresence>
      </div>
    </div>
    </MotionConfig>
  );
}
