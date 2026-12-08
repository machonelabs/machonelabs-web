"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import type { Dict } from "@/lib/i18n";

type Key = "type" | "need" | "goal" | "budget" | "timing";

type Answers = Record<Key, string[]>;
const EMPTY: Answers = { type: [], need: [], goal: [], budget: [], timing: [] };

export function StartFlow({ t }: { t: Dict["start"] }) {
  const STEPS = t.steps as { key: Key; multi: boolean; q: string; hint: string; opts: { id: string; label: string; sub?: string }[] }[];
  const TOTAL = STEPS.length + 1;
  const labels = (key: Key, ids: string[]) => {
    const st = STEPS.find((x) => x.key === key);
    return ids.map((id) => st?.opts.find((o) => o.id === id)?.label ?? id).join(", ") || "-";
  };
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");

  const isContact = step === STEPS.length;
  const isDone = step > STEPS.length;
  const current = step < STEPS.length ? STEPS[step] : null;
  const selected = current ? a[current.key] : [];
  const canNext = current ? selected.length > 0 : false;
  const progress = isDone ? 100 : Math.round((step / TOTAL) * 100);

  const go = useCallback((d: 1 | -1) => {
    setDir(d);
    setStep((s) => Math.max(0, s + d));
  }, []);

  const pick = useCallback(
    (id: string) => {
      if (!current) return;
      setA((prev) => {
        const list = prev[current.key];
        const next = current.multi ? (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]) : [id];
        return { ...prev, [current.key]: next };
      });
      if (!current.multi) {
        window.setTimeout(() => go(1), 260);
      }
    },
    [current, go]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (!current) return;
      const n = Number(e.key);
      if (n >= 1 && n <= current.opts.length) {
        e.preventDefault();
        pick(current.opts[n - 1].id);
      } else if (e.key === "Enter" && canNext) {
        e.preventDefault();
        go(1);
      } else if (e.key === "Backspace" && step > 0) {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, canNext, step, pick, go]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const m = t.mail;
    const body = [
      `${m.name}: ${name}`,
      `${m.email}: ${email}`,
      `${m.company}: ${company || "-"}`,
      "",
      `${m.who}: ${labels("type", a.type)}`,
      `${m.wants}: ${labels("need", a.need)}`,
      `${m.goals}: ${labels("goal", a.goal)}`,
      `${m.budget}: ${labels("budget", a.budget)}`,
      `${m.timing}: ${labels("timing", a.timing)}`,
      "",
      `${m.notes}: ${notes || "-"}`,
    ].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
      `${m.subject}: ${name || "machonelabs.com"}`
    )}&body=${encodeURIComponent(body)}`;
    go(1);
  }

  const needs = a.need.length ? a.need : ["unsure"];
  const first = name.trim().split(" ")[0];

  return (
    <div className="start">
      <div className="start-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="start-stage">
        {current && (
          <section key={current.key} className={`start-card dir-${dir}`} aria-labelledby={`q-${current.key}`}>
            <p className="start-count">
              {step + 1} <span>/ {TOTAL}</span>
            </p>
            <h1 id={`q-${current.key}`} className="start-q">
              {current.q}
            </h1>
            <p className="start-hint">{current.hint}</p>
            <div className={`start-options ${current.opts.length > 4 ? "many" : ""}`}>
              {current.opts.map((o, i) => {
                const on = selected.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    className={`start-option ${on ? "is-on" : ""}`}
                    aria-pressed={on}
                    onClick={() => pick(o.id)}
                  >
                    <kbd>{i + 1}</kbd>
                    <span>
                      <b>{o.label}</b>
                      {o.sub && <small>{o.sub}</small>}
                    </span>
                    <i aria-hidden="true">✓</i>
                  </button>
                );
              })}
            </div>
            <div className="start-nav">
              {step > 0 ? (
                <button type="button" className="btn btn-line" onClick={() => go(-1)}>
                  {t.back}
                </button>
              ) : (
                <span />
              )}
              {current.multi && (
                <button type="button" className="btn btn-dark btn-lg" disabled={!canNext} onClick={() => go(1)}>
                  {t.next} <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
            <p className="start-tip">
              {t.tipA} <kbd>1</kbd>–<kbd>{current.opts.length}</kbd> {t.tipB}
              {current.multi ? t.tipEnter : ""}.
            </p>
          </section>
        )}

        {isContact && (
          <section key="contact" className={`start-card dir-${dir}`} aria-labelledby="q-contact">
            <p className="start-count">
              {TOTAL} <span>/ {TOTAL}</span>
            </p>
            <h1 id="q-contact" className="start-q">
              {t.contactQ}
            </h1>
            <p className="start-hint">{t.contactHint}</p>
            <form className="start-form" onSubmit={submit}>
              <div className="start-fields">
                <label>
                  {t.name}
                  <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label>
                  {t.email}
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
              </div>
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
          </section>
        )}

        {isDone && (
          <section key="done" className="start-card start-done dir-1" aria-labelledby="q-done">
            <p className="start-badge">{t.badge}</p>
            <h1 id="q-done" className="start-q">
              {first ? t.doneTitleNamed.replace("{name}", first) : t.doneTitle}
            </h1>
            <p className="start-hint">
              {t.doneHint}
            </p>
            <ul className="start-ideas">
              {needs.map((n, i) => (
                <li key={n} style={{ animationDelay: `${i * 90}ms` }}>
                  <span className="dot" aria-hidden="true" />
                  <div>
                    <b>{t.ideas[n].title}</b>
                    <p>{t.ideas[n].text}</p>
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
          </section>
        )}
      </div>
    </div>
  );
}
