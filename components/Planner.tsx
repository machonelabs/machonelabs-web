"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";

type Key = "type" | "need" | "goal" | "timing";
type Option = { id: string; label: string; sub: string };
type Step = { key: Key; multi: boolean; q: string; hint: string; opts: Option[] };

const STEPS: Step[] = [
  {
    key: "type",
    multi: false,
    q: "What best describes you?",
    hint: "Pick one. It helps us point you to the right solution.",
    opts: [
      { id: "business", label: "Small business", sub: "Shop, service, restaurant, clinic, studio…" },
      { id: "startup", label: "Startup or founder", sub: "You have a product idea to launch" },
      { id: "creator", label: "Creator", sub: "YouTube, Instagram or other content" },
      { id: "other", label: "Something else", sub: "Agency, non-profit, team… tell us" },
    ],
  },
  {
    key: "need",
    multi: true,
    q: "What do you need?",
    hint: "Pick all that apply.",
    opts: [
      { id: "website", label: "A website", sub: "New site or a redesign" },
      { id: "app", label: "A web or mobile app", sub: "Booking, ordering, portal, custom tool" },
      { id: "saas", label: "A SaaS product", sub: "Software you sell by subscription" },
      { id: "agent", label: "AI agents", sub: "Agentic workflows that handle tasks" },
      { id: "automation", label: "Automation", sub: "Connect apps, cut manual work" },
      { id: "unsure", label: "Not sure yet", sub: "Let's figure it out together" },
    ],
  },
  {
    key: "goal",
    multi: true,
    q: "What matters most right now?",
    hint: "Pick all that apply.",
    opts: [
      { id: "customers", label: "Get more customers", sub: "Be found and convert visitors" },
      { id: "time", label: "Save time", sub: "Less busywork every week" },
      { id: "sell", label: "Sell online", sub: "Payments, orders and bookings" },
      { id: "launch", label: "Launch an idea", sub: "Get a first version in front of people" },
    ],
  },
  {
    key: "timing",
    multi: false,
    q: "When would you like to start?",
    hint: "No pressure. It just helps us plan.",
    opts: [
      { id: "now", label: "Right away", sub: "This month" },
      { id: "soon", label: "Soon", sub: "In the next 1–3 months" },
      { id: "exploring", label: "Just exploring", sub: "Seeing what is possible" },
    ],
  },
];

const IDEAS: Record<string, string> = {
  website: "A fast, mobile-friendly website built to turn visitors into customers.",
  app: "A web or mobile app shaped around how you and your customers actually work.",
  saas: "A focused first version of your SaaS, ready for real users and payments.",
  agent: "AI agents that take care of multi-step tasks, with you approving the important steps.",
  automation: "Automations that connect your apps and remove repetitive manual work.",
  unsure: "A short call to map out your goals and find the best place to start.",
};

const GOAL_LABEL: Record<string, string> = {
  customers: "getting more customers",
  time: "saving time",
  sell: "selling online",
  launch: "launching your idea",
};

const TYPE_LABEL: Record<string, string> = {
  business: "a small business",
  startup: "a startup",
  creator: "a creator",
  other: "your team",
};

type Answers = Record<Key, string[]>;
const empty: Answers = { type: [], need: [], goal: [], timing: [] };

function labelsFor(key: Key, ids: string[]) {
  const step = STEPS.find((s) => s.key === key);
  return ids.map((id) => step?.opts.find((o) => o.id === id)?.label ?? id).join(", ");
}

export function Planner() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(empty);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const isResult = step >= STEPS.length;
  const current = isResult ? null : STEPS[step];
  const selected = current ? answers[current.key] : [];
  const canNext = selected.length > 0;
  const progress = Math.round(((isResult ? STEPS.length : step + 0.5) / STEPS.length) * 100);

  function pick(id: string) {
    if (!current) return;
    setAnswers((prev) => {
      const list = prev[current.key];
      const next = current.multi
        ? list.includes(id)
          ? list.filter((v) => v !== id)
          : [...list, id]
        : [id];
      return { ...prev, [current.key]: next };
    });
  }

  function restart() {
    setAnswers(empty);
    setStep(0);
  }

  const needs = answers.need.length ? answers.need : ["unsure"];
  const goals = answers.goal.length
    ? answers.goal.map((g) => GOAL_LABEL[g]).join(" and ")
    : "your goals";
  const who = TYPE_LABEL[answers.type[0] ?? "other"];

  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      "",
      `I am: ${labelsFor("type", answers.type)}`,
      `I need: ${labelsFor("need", answers.need)}`,
      `What matters most: ${labelsFor("goal", answers.goal)}`,
      `Timing: ${labelsFor("timing", answers.timing)}`,
    ].join("\n");
    const url = `mailto:${site.email}?subject=${encodeURIComponent(
      "Project plan from machonelabs.com"
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  }

  return (
    <div className="glass planner">
      <div className="planner-top">
        <span className="mono-label">● {isResult ? "Your plan" : `Question ${step + 1} of ${STEPS.length}`}</span>
        {step > 0 && (
          <button type="button" className="link-btn" onClick={() => setStep((s) => Math.max(0, s - 1))}>
            ← Back
          </button>
        )}
      </div>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>

      {current && (
        <div className="planner-body" key={current.key}>
          <div>
            <h3 className="serif planner-q">{current.q}</h3>
            <p className="muted">{current.hint}</p>
          </div>
          <div className="options">
            {current.opts.map((o) => {
              const on = selected.includes(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  className={`option ${on ? "is-on" : ""}`}
                  aria-pressed={on}
                  onClick={() => pick(o.id)}
                >
                  <span className="option-label">{o.label}</span>
                  <span className="option-sub">{o.sub}</span>
                </button>
              );
            })}
          </div>
          <div className="planner-actions">
            <button type="button" className="btn btn-light" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
              {step === STEPS.length - 1 ? "See my plan" : "Next"}
            </button>
          </div>
        </div>
      )}

      {isResult && (
        <div className="planner-body">
          <div>
            <h3 className="serif planner-q">Here&apos;s where we&apos;d start.</h3>
            <p className="muted">
              For {who} focused on {goals}, here is what we would look at first:
            </p>
          </div>
          <ul className="ideas">
            {needs.map((n) => (
              <li key={n}>
                <span aria-hidden="true" className="star">✳</span>
                <span>{IDEAS[n]}</span>
              </li>
            ))}
          </ul>
          <div className="row-wrap">
            <a className="btn btn-light" href={site.bookingUrl}>
              Book a free 20-min call
            </a>
            <a className="btn btn-glass" href={`mailto:${site.email}?subject=${encodeURIComponent("Project idea")}`}>
              Email us instead
            </a>
          </div>
          <form className="planner-form" onSubmit={send}>
            <p>Or send your answers and we&apos;ll reply within one business day.</p>
            <div className="fields">
              <label>
                Your name
                <input type="text" name="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Email
                <input type="email" name="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
            </div>
            <button type="submit" className="btn btn-accent">
              Send my answers
            </button>
          </form>
          <button type="button" className="link-btn small" onClick={restart}>
            Start over
          </button>
        </div>
      )}
    </div>
  );
}
