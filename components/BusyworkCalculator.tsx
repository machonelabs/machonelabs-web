"use client";

import { useId, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { Dict, Lang } from "@/lib/i18n";

const WEEKS = 48;

export function BusyworkCalculator({ t, lang }: { t: Dict["calc"]; lang: Lang }) {
  const [people, setPeople] = useState(2);
  const [hours, setHours] = useState(6);
  const [rate, setRate] = useState(35);
  const id = useId();

  const yearlyHours = people * hours * WEEKS;
  const yearlyCost = yearlyHours * rate;
  const locale = lang === "fr" ? "fr-CA" : "en-CA";
  const money = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
  const num = (n: number) => new Intl.NumberFormat(locale).format(n);

  const sliders = [
    { key: "p", label: t.people, value: people, set: setPeople, min: 1, max: 20, step: 1, fmt: (v: number) => num(v) },
    { key: "h", label: t.hours, value: hours, set: setHours, min: 1, max: 30, step: 1, fmt: (v: number) => `${v} h` },
    { key: "r", label: t.rate, value: rate, set: setRate, min: 15, max: 150, step: 5, fmt: (v: number) => money(v) },
  ];

  return (
    <div className="calc">
      <div className="calc-inputs">
        {sliders.map((s) => {
          const pct = ((s.value - s.min) / (s.max - s.min)) * 100;
          return (
            <div key={s.key} className="calc-field">
              <div className="calc-label">
                <label htmlFor={`${id}-${s.key}`}>{s.label}</label>
                <output htmlFor={`${id}-${s.key}`}>{s.fmt(s.value)}</output>
              </div>
              <input
                id={`${id}-${s.key}`}
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                style={{ "--pct": `${pct}%` } as CSSProperties}
              />
            </div>
          );
        })}
      </div>
      <div className="calc-result" aria-live="polite">
        <p className="calc-k">{t.perYear}</p>
        <p className="calc-big">
          {money(yearlyCost)}
          <span> {t.perYearSuffix}</span>
        </p>
        <p className="calc-sub">
          {num(yearlyHours)} {t.hoursYear}
        </p>
        <div className="calc-save">
          <p>{t.half}</p>
          <b>
            {money(Math.round(yearlyCost / 2))} · {num(Math.round(yearlyHours / 2))} h
          </b>
        </div>
        <Link href={`/${lang}/start`} className="btn btn-dark btn-lg">
          {t.cta}
        </Link>
        <p className="calc-note">{t.disclaimer}</p>
      </div>
    </div>
  );
}
