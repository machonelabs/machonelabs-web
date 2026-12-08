"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import type { Dict, Locale } from "@/i18n/types";
import { localeTags } from "@/i18n/config";
import { href } from "@/lib/routes";

const WEEKS = 48;

type StepperProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
  less: string;
  more: string;
};

function Stepper({ id, label, value, min, max, step, display, onChange, less, more }: StepperProps) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className="stepper">
      <label htmlFor={id} className="stepper-label">
        {label}
      </label>
      <div className="stepper-box">
        <button
          type="button"
          className="stepper-btn"
          aria-label={`${less}: ${label}`}
          onClick={() => onChange(clamp(value - step))}
          disabled={value <= min}
        >
          −
        </button>
        <input
          id={id}
          className="stepper-input"
          inputMode="numeric"
          value={display}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/[^\d]/g, ""));
            if (!Number.isNaN(n) && n > 0) onChange(clamp(n));
          }}
        />
        <button
          type="button"
          className="stepper-btn"
          aria-label={`${more}: ${label}`}
          onClick={() => onChange(clamp(value + step))}
          disabled={value >= max}
        >
          +
        </button>
      </div>
    </div>
  );
}

/** Smoothly counts a number toward its new value (instant for reduced motion). */
function useTweened(value: number, ms = 650) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      from.current = value;
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      const v = a + (value - a) * (1 - Math.pow(1 - k, 4));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

export function BusyworkCalculator({ t, lang }: { t: Dict["calc"]; lang: Locale }) {
  const [people, setPeople] = useState(2);
  const [hours, setHours] = useState(6);
  const [rate, setRate] = useState(35);
  const id = useId();

  const yearlyHours = people * hours * WEEKS;
  const yearlyCost = yearlyHours * rate;
  const costShown = useTweened(yearlyCost);
  const hoursShown = useTweened(yearlyHours);
  const locale = localeTags[lang].hreflang;
  const money = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(n);
  const compact = (n: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "CAD", notation: "compact", maximumFractionDigits: 1 }).format(n);
  const num = (n: number) => new Intl.NumberFormat(locale).format(n);

  // Chart: cumulative cost month by month, by hand vs. with half of it automated.
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const perMonth = yearlyCost / 12;
  const max = Math.max(perMonth * 12, 1);
  const W = 560;
  const H = 220;
  const padL = 8;
  const padB = 26;
  const top = 22;
  const slot = (W - padL) / 12;
  const barW = slot * 0.34;
  const y = (v: number) => top + (H - padB - top) * (1 - v / max);

  return (
    <div className="calc">
      <div className="calc-inputs">
        <Stepper id={`${id}-p`} label={t.people} value={people} min={1} max={50} step={1} display={num(people)} onChange={setPeople} less={t.less} more={t.more} />
        <Stepper id={`${id}-h`} label={t.hours} value={hours} min={1} max={40} step={1} display={`${hours} h`} onChange={setHours} less={t.less} more={t.more} />
        <Stepper id={`${id}-r`} label={t.rate} value={rate} min={15} max={250} step={5} display={money(rate)} onChange={setRate} less={t.less} more={t.more} />
        <div className="calc-total">
          <p className="sr-only" aria-live="polite">
            {t.perYear} {money(yearlyCost)} {t.perYearSuffix}, {num(yearlyHours)} {t.hoursYear}
          </p>
          <div aria-hidden="true">
            <p>{t.perYear}</p>
            <p className="calc-big">
              {money(Math.round(costShown))} <span>{t.perYearSuffix}</span>
            </p>
            <p className="calc-sub">
              {num(Math.round(hoursShown))} {t.hoursYear}
            </p>
          </div>
        </div>
      </div>

      <div className="calc-chart">
        <div className="chart-head">
          <p className="chart-title">{t.chartTitle}</p>
          <ul className="chart-legend">
            <li>
              <i className="sw sw-now" /> {t.legendNow}
            </li>
            <li>
              <i className="sw sw-auto" /> {t.legendAuto}
            </li>
          </ul>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="chart-svg"
          role="img"
          aria-label={`${t.chartTitle}: ${t.legendNow} ${money(yearlyCost)}, ${t.legendAuto} ${money(yearlyCost / 2)}`}
        >
          {[0.25, 0.5, 0.75, 1].map((g) => (
            <line key={g} x1={padL} x2={W} y1={y(max * g)} y2={y(max * g)} className="chart-grid" />
          ))}
          {months.map((m, i) => {
            const now = perMonth * m;
            const auto = now / 2;
            const x = padL + i * slot + slot / 2;
            return (
              <g key={m} style={{ "--m": m } as React.CSSProperties}>
                <rect className="bar bar-now" x={x - barW - 1} y={y(now)} width={barW} height={H - padB - y(now)} rx="3" />
                <rect className="bar bar-auto" x={x + 1} y={y(auto)} width={barW} height={H - padB - y(auto)} rx="3" />
                {(m === 1 || m % 3 === 0) && (
                  <text x={x} y={H - 6} textAnchor="middle" className="chart-x">
                    {t.month} {m}
                  </text>
                )}
              </g>
            );
          })}
          <text x={W - 2} y={y(max) - 6} textAnchor="end" className="chart-y">
            {compact(max)}
          </text>
        </svg>
        <div className="calc-save">
          <p>{t.half}</p>
          <b>
            {money(Math.round(yearlyCost / 2))} · {num(Math.round(yearlyHours / 2))} h
          </b>
        </div>
        <div className="calc-actions">
          <Link href={href(lang, "start")} className="btn btn-dark btn-lg">
            {t.cta}
          </Link>
          <p className="calc-note">{t.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
