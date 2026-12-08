"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { site } from "@/lib/site";

type Key = "type" | "need" | "goal" | "budget" | "timing";
type Option = { id: string; label: string; sub?: string };
type Step = { key: Key; multi: boolean; q: string; hint: string; opts: Option[] };

const STEPS: Step[] = [
  {
    key: "type",
    multi: false,
    q: "First, who are we talking to?",
    hint: "Pick the one that fits best.",
    opts: [
      { id: "business", label: "A small business", sub: "Shop, restaurant, clinic, studio, trades…" },
      { id: "startup", label: "A startup or founder", sub: "You have a product idea to launch" },
      { id: "creator", label: "A creator", sub: "YouTube, Instagram, courses, community" },
      { id: "other", label: "Something else", sub: "Agency, non-profit, internal team…" },
    ],
  },
  {
    key: "need",
    multi: true,
    q: "What would you like us to build?",
    hint: "Choose as many as you like.",
    opts: [
      { id: "website", label: "A website", sub: "New site or a redesign" },
      { id: "app", label: "A web or mobile app", sub: "Booking, ordering, portal, custom tool" },
      { id: "saas", label: "A SaaS product", sub: "Software you sell by subscription" },
      { id: "agent", label: "AI agents", sub: "Agentic workflows that handle tasks" },
      { id: "automation", label: "Automation", sub: "Connect your apps, cut manual work" },
      { id: "unsure", label: "Not sure yet", sub: "Help me figure it out" },
    ],
  },
  {
    key: "goal",
    multi: true,
    q: "What would make this a win for you?",
    hint: "Choose as many as you like.",
    opts: [
      { id: "customers", label: "More customers", sub: "Get found and turn visitors into buyers" },
      { id: "time", label: "Hours back every week", sub: "Less busywork, fewer mistakes" },
      { id: "sell", label: "Sell or book online", sub: "Payments, orders, appointments" },
      { id: "launch", label: "Launch my idea", sub: "Get a first version in front of people" },
    ],
  },
  {
    key: "budget",
    multi: false,
    q: "Do you have a budget in mind?",
    hint: "A rough range helps us suggest the right plan. No pressure.",
    opts: [
      { id: "lt2k", label: "Under $2,000" },
      { id: "2to5", label: "$2,000 – $5,000" },
      { id: "5to15", label: "$5,000 – $15,000" },
      { id: "15plus", label: "$15,000 +" },
      { id: "unsure", label: "Not sure yet" },
    ],
  },
  {
    key: "timing",
    multi: false,
    q: "When would you like to get started?",
    hint: "So we can plan around you.",
    opts: [
      { id: "now", label: "Right away", sub: "This month" },
      { id: "soon", label: "Soon", sub: "In the next 1–3 months" },
      { id: "exploring", label: "Just exploring", sub: "Seeing what's possible" },
    ],
  },
];

const IDEAS: Record<string, { title: string; text: string }> = {
  website: { title: "A website that sells", text: "Fast, mobile-first, built to turn visitors into enquiries and bookings." },
  app: { title: "An app built around your day", text: "Booking, ordering or a client portal shaped around how you actually work." },
  saas: { title: "Your SaaS, version one", text: "A focused first release with sign-ups and payments, ready for real users." },
  agent: { title: "AI agents for the busywork", text: "Agents that handle multi-step tasks, with you approving the important steps." },
  automation: { title: "Apps that work together", text: "Automations that move data between your tools so nobody copies and pastes." },
  unsure: { title: "A free 20-minute strategy call", text: "We map your goals and find the one thing that will make the biggest difference." },
};

type Answers = Record<Key, string[]>;
const EMPTY: Answers = { type: [], need: [], goal: [], budget: [], timing: [] };
const TOTAL = STEPS.length + 1; // + contact step

function labels(key: Key, ids: string[]) {
  const s = STEPS.find((x) => x.key === key);
  return ids.map((id) => s?.opts.find((o) => o.id === id)?.label ?? id).join(", ") || "-";
}

export function StartFlow() {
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
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Business / website: ${company || "-"}`,
      "",
      `Who: ${labels("type", a.type)}`,
      `Wants: ${labels("need", a.need)}`,
      `Goals: ${labels("goal", a.goal)}`,
      `Budget: ${labels("budget", a.budget)}`,
      `Timing: ${labels("timing", a.timing)}`,
      "",
      `Notes: ${notes || "-"}`,
    ].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(
      `New project: ${name || "machonelabs.com"}`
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
                  ← Back
                </button>
              ) : (
                <span />
              )}
              {current.multi && (
                <button type="button" className="btn btn-dark btn-lg" disabled={!canNext} onClick={() => go(1)}>
                  Continue <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
            <p className="start-tip">
              Tip: press <kbd>1</kbd>–<kbd>{current.opts.length}</kbd> to choose{current.multi ? ", Enter to continue" : ""}.
            </p>
          </section>
        )}

        {isContact && (
          <section key="contact" className={`start-card dir-${dir}`} aria-labelledby="q-contact">
            <p className="start-count">
              {TOTAL} <span>/ {TOTAL}</span>
            </p>
            <h1 id="q-contact" className="start-q">
              Where should we send your plan?
            </h1>
            <p className="start-hint">A real person replies within one business day. No spam, ever.</p>
            <form className="start-form" onSubmit={submit}>
              <div className="start-fields">
                <label>
                  Your name
                  <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label>
                  Email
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
                Business name or website <span className="opt">(optional)</span>
                <input autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
              </label>
              <label>
                Anything else we should know? <span className="opt">(optional)</span>
                <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </label>
              <div className="start-nav">
                <button type="button" className="btn btn-line" onClick={() => go(-1)}>
                  ← Back
                </button>
                <button type="submit" className="btn btn-dark btn-lg">
                  Get my plan <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {isDone && (
          <section key="done" className="start-card start-done dir-1" aria-labelledby="q-done">
            <p className="start-badge">✓ Plan ready</p>
            <h1 id="q-done" className="start-q">
              {first ? `Thanks ${first}, here's` : "Here's"} where we&apos;d start.
            </h1>
            <p className="start-hint">
              Your email app opened with your answers. Hit send and we&apos;ll reply within one business day.
            </p>
            <ul className="start-ideas">
              {needs.map((n, i) => (
                <li key={n} style={{ animationDelay: `${i * 90}ms` }}>
                  <span className="dot" aria-hidden="true" />
                  <div>
                    <b>{IDEAS[n].title}</b>
                    <p>{IDEAS[n].text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="start-next">
              <p>Want to move faster? Book a free 20-minute call and we&apos;ll walk you through it.</p>
              <div className="row-wrap">
                <a href={site.bookingUrl} className="btn btn-dark btn-lg">
                  Book a free call
                </a>
                <a href={`mailto:${site.email}`} className="btn btn-line btn-lg">
                  Email didn&apos;t open? Write to {site.email}
                </a>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
