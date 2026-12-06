"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useId, useState } from "react";
import { formatCurrency, fromUsd } from "@/lib/currency";
import { cn } from "@/lib/format";
import { estimateMonthly } from "@/lib/tax-estimates";
import { useCurrency } from "./currency";

const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function Calculator() {
  const id = useId();
  const { code, info } = useCurrency();
  const min = fromUsd(500, code), max = fromUsd(20_000, code), step = Math.max(info.step, fromUsd(50, code));
  const presets = [2_000, 3_000, 5_000, 8_000, 12_000].map((v) => fromUsd(v, code));
  const [salary, setSalary] = useState(() => fromUsd(5_000, code));
  const [text, setText] = useState(() => String(fromUsd(5_000, code)));

  const set = (n: number) => { const v = Math.max(0, Math.min(max * 10, Math.round(n) || 0)); setSalary(v); setText(String(v)); };
  const onType = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, "").slice(0, 9);
    setText(digits);
    setSalary(Math.min(max * 10, Number(digits) || 0));
  };
  // Whole amounts as "$5,000"; amounts with cents always with two decimals ("£590.50").
  const money = (n: number) => {
    if (Number.isInteger(n)) return formatCurrency(n, code);
    const digits = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
    return /^[A-Za-z]/.test(info.symbol) ? `${info.symbol} ${digits}` : `${info.symbol}${digits}`;
  };

  // All tax arithmetic comes from the shared per-country estimates; nothing is calculated here.
  const r = estimateMonthly(code, salary);
  const est = r.estimate;
  const noTax = !!est && salary > 0 && r.annualTax === 0 && est.annualTax(1e9) === 0;
  const sliderValue = Math.max(min, Math.min(max, salary));
  const p = ((sliderValue - min) / (max - min)) * 100;
  const share = (n: number) => (salary > 0 ? `${Math.max(0, Math.min(100, (n / salary) * 100))}%` : "0%");

  return (
    <div data-calc-currency={code}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0">
          <label htmlFor={`${id}-n`} className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">Monthly gross salary</label>
          <div className="mt-3 flex items-baseline gap-3 border-b-2 border-line pb-2 transition-colors focus-within:border-brand-500">
            <span className="text-sm font-semibold text-muted">{info.symbol}</span>
            <input id={`${id}-n`} data-testid="calc-salary" type="text" inputMode="numeric" autoComplete="off" value={text ? whole.format(Number(text)) : ""} onChange={(e) => onType(e.target.value)} onBlur={() => set(salary)}
              aria-describedby={`${id}-note`} placeholder="0"
              className="h-16 w-full min-w-0 bg-transparent font-display text-[44px] font-light leading-none tracking-[-0.03em] text-ink tabular-nums placeholder:text-muted/50 focus:outline-none sm:text-[60px]" />
          </div>
          <input type="range" aria-label="Monthly gross salary slider" min={min} max={max} step={step} value={sliderValue} onChange={(e) => set(Number(e.target.value))}
            aria-valuetext={money(sliderValue)} className="mk-range mt-4" style={{ "--p": `${p}%` } as React.CSSProperties} />
          <div className="flex justify-between text-[12px] tabular-nums text-muted"><span>{compact.format(min)}</span><span>{compact.format(max)}</span></div>

          <div className="mt-5 flex flex-wrap gap-2">
            {presets.map((v) => (
              <button key={v} type="button" onClick={() => set(v)} aria-pressed={salary === v}
                className={cn("h-11 rounded-full px-5 text-[13px] font-semibold tabular-nums transition-colors", salary === v ? "bg-noir-900 text-white" : "bg-white text-muted ring-1 ring-line hover:text-ink hover:ring-brand-300")}>
                {compact.format(v)}
              </button>
            ))}
          </div>

          <div className="mt-10 border-t border-line pt-6">
            <p className="text-[13px] font-semibold text-ink">Tax rules in use</p>
            {est ? (
              <>
                <p data-testid="calc-country" className="mt-2 text-[15px] text-ink"><span className="font-semibold">{est.country}</span> <span className="text-muted">· {est.basis}</span></p>
                <p className="mt-2 text-[13px] leading-relaxed text-muted">Follows the currency chosen at the top of the page. Switch currency to see another country.</p>
              </>
            ) : (
              <p data-testid="calc-country" className="mt-2 text-[15px] text-muted">We do not have an income-tax estimate for {code} yet, so no tax is deducted here.</p>
            )}
          </div>
        </div>

        <div className="min-w-0 self-start">
          <div className="mk-dark mk-navy overflow-hidden rounded-3xl p-6 shadow-[0_40px_80px_-36px_rgba(56,72,224,.75)] sm:p-10" aria-live="polite" aria-atomic="true">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">Take-home, per month</p>
            <p className="mt-4 break-words font-display text-[44px] font-light leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[60px]" data-testid="calc-takehome">{money(r.takeHome)}</p>
            {noTax ? (
              <p data-testid="calc-notax" className="mt-5 inline-flex rounded-full bg-brand-500/25 px-3.5 py-1.5 text-[13px] font-semibold text-brand-100 ring-1 ring-brand-300/40">No personal income tax on salaries</p>
            ) : (
              <>
                <div className="mt-7 flex h-2 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`Take-home ${pct.format(100 - r.effectiveRate)} percent of gross, income tax ${pct.format(r.effectiveRate)} percent`}>
                  <div className="h-full bg-brand-400 transition-[width] duration-300" style={{ width: share(r.takeHome) }} />
                  <div className="h-full bg-white transition-[width] duration-300" style={{ width: share(r.monthlyTax) }} />
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-white/70">
                  <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand-400" aria-hidden />Take-home</li>
                  <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-white" aria-hidden />Income tax</li>
                </ul>
              </>
            )}
            <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {[
                { k: "Income tax, per month", v: money(r.monthlyTax), id: "calc-monthly-tax" },
                { k: "Income tax, per year", v: money(r.annualTax), id: "calc-annual-tax" },
              ].map((row) => (
                <div key={row.id} className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-[14px] text-white/70">{row.k}</dt>
                  <dd className="shrink-0 text-right font-display text-[17px] font-semibold text-white tabular-nums" data-testid={row.id}>{row.v}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-[14px] text-white/70">Effective tax rate</dt>
                <dd className="font-display text-[17px] font-semibold text-brand-300 tabular-nums" data-testid="calc-rate">{pct.format(r.effectiveRate)}%</dd>
              </div>
            </dl>
            {est && <p className="mt-5 text-[13px] text-white/60">{est.country} · {est.basis}</p>}
          </div>
        </div>
      </div>
      <p id={`${id}-note`} className="mt-10 max-w-4xl text-[13px] leading-relaxed text-muted">
        {est ? `${est.excludes} ` : ""}An estimate for a single salaried person. In NexHR each company sets its own tax slabs and deductions.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link href="/register" className="group inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700">Run payroll like this for your team<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
        <Link href="/features#payroll" className="inline-flex h-12 items-center justify-center rounded-lg border border-line bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:border-brand-300 hover:text-brand-700">How payroll works</Link>
      </div>
    </div>
  );
}

/** Salary and income-tax estimate for the country that matches the currency chosen in the header. */
export function TaxCalculator() {
  const { code } = useCurrency();
  // Remount on a currency change so the salary range, presets and default restart in the new currency.
  return <Calculator key={code} />;
}
