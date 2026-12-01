"use client";
import { useId, useState } from "react";
import { calcAnnualTax, type TaxSlabLike } from "@/lib/payroll/calc";
import { cn } from "@/lib/format";

const EOBI_EMPLOYEE = 370;
const MIN = 25_000, MAX = 1_000_000, STEP = 5_000, HARD_MAX = 10_000_000;
const pkr = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const short = (n: number) => (n >= 1_000_000 ? `${pct.format(n / 1_000_000)}M` : `${pkr.format(n / 1000)}K`);

/** Salary and income-tax estimate, computed in the browser with the same slab function the payroll engine uses. */
export function TaxCalculator({ slabs }: { slabs: TaxSlabLike[] }) {
  const id = useId();
  const [salary, setSalary] = useState(150_000);
  const [text, setText] = useState("150000");

  const set = (n: number) => { const v = Math.max(0, Math.min(HARD_MAX, Math.round(n) || 0)); setSalary(v); setText(String(v)); };
  const onType = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, "").slice(0, 8);
    setText(digits);
    setSalary(Math.min(HARD_MAX, Number(digits) || 0));
  };

  const annual = salary * 12;
  const annualTax = calcAnnualTax(annual, slabs);
  const monthlyTax = annualTax / 12;
  const eobi = salary > 0 ? Math.min(EOBI_EMPLOYEE, salary) : 0;
  const takeHome = Math.max(0, salary - monthlyTax - eobi);
  const effective = annual > 0 ? (annualTax / annual) * 100 : 0;
  const sorted = [...slabs].sort((a, b) => a.minIncome - b.minIncome);
  const activeIdx = sorted.reduce((acc, s, i) => (annual > s.minIncome ? i : acc), 0);
  const sliderValue = Math.max(MIN, Math.min(MAX, salary));
  const p = ((sliderValue - MIN) / (MAX - MIN)) * 100;
  const share = (n: number) => (salary > 0 ? `${Math.max(0, (n / salary) * 100)}%` : "0%");

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-noir-950 p-5 shadow-[0_40px_90px_-40px_rgba(4,16,12,.75)] ring-1 ring-noir-900/10 sm:p-8 lg:p-10">
      <div aria-hidden className="mk-grid pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute left-[-8rem] top-[-10rem] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.32),transparent)]" />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <label htmlFor={`${id}-n`} className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-300">Monthly gross salary</label>
          <div className="mt-4 flex items-baseline gap-3 border-b border-ivory/15 pb-3 focus-within:border-gold-400/70">
            <span className="text-sm font-medium tracking-widest text-gold-300">PKR</span>
            <input id={`${id}-n`} type="text" inputMode="numeric" autoComplete="off" value={text ? pkr.format(Number(text)) : ""} onChange={(e) => onType(e.target.value)} onBlur={() => set(salary)}
              aria-describedby={`${id}-note`} placeholder="0"
              className="h-14 w-full min-w-0 bg-transparent font-display text-[40px] font-light leading-none tracking-tight text-ivory tabular-nums placeholder:text-ivory/25 focus:outline-none sm:text-[52px]" />
          </div>
          <input type="range" aria-label="Monthly gross salary slider" min={MIN} max={MAX} step={STEP} value={sliderValue} onChange={(e) => set(Number(e.target.value))}
            aria-valuetext={`PKR ${pkr.format(sliderValue)}`} className="mk-range mt-3" style={{ "--p": `${p}%` } as React.CSSProperties} />
          <div className="flex justify-between text-[11px] tabular-nums text-ivory/40"><span>{short(MIN)}</span><span>{short(MAX)}</span></div>

          <div className="mt-5 flex flex-wrap gap-2">
            {[60_000, 100_000, 150_000, 250_000, 500_000].map((v) => (
              <button key={v} type="button" onClick={() => set(v)} aria-pressed={salary === v}
                className={cn("h-11 rounded-full border px-4 text-[13px] font-medium tabular-nums transition-colors", salary === v ? "border-gold-400/70 bg-gold-400/10 text-gold-200" : "border-ivory/15 text-ivory/65 hover:border-ivory/35 hover:text-ivory")}>
                {short(v)}
              </button>
            ))}
          </div>

          <div className="mt-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory/45">Salaried slabs · FY 2025-26</p>
            <ol className="mt-3 divide-y divide-ivory/10 border-y border-ivory/10 text-[12px] sm:text-[13px]">
              {sorted.map((s, i) => (
                <li key={s.minIncome} aria-current={i === activeIdx && annual > 0 ? "true" : undefined}
                  className={cn("flex items-center justify-between gap-3 px-2 py-2 tabular-nums transition-colors duration-300", i === activeIdx && annual > 0 ? "bg-gold-400/10 text-gold-200" : "text-ivory/50")}>
                  <span>{s.maxIncome == null ? `Above ${short(s.minIncome)}` : s.minIncome === 0 ? `Up to ${short(s.maxIncome)}` : `${short(s.minIncome)} to ${short(s.maxIncome)}`}</span>
                  <span>{s.ratePercent === 0 ? "No tax" : `${s.fixedTax > 0 ? `${pkr.format(s.fixedTax)} + ` : ""}${s.ratePercent}% above ${short(s.minIncome)}`}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="min-w-0" aria-live="polite" aria-atomic="true">
          <div className="rounded-3xl border border-gold-400/30 bg-gold-400/[0.06] p-5 sm:p-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-200">Estimated take-home, per month</p>
            <p className="mt-3 break-words font-display text-[40px] font-light leading-none tracking-tight text-ivory tabular-nums sm:text-[52px]" data-testid="calc-takehome">
              <span className="mr-2 font-sans text-sm font-medium tracking-widest text-gold-300">PKR</span>{pkr.format(takeHome)}
            </p>
            <div className="mt-6 flex h-2 overflow-hidden rounded-full bg-ivory/10" role="img" aria-label={`Take-home ${pct.format(salary > 0 ? (takeHome / salary) * 100 : 0)} percent of gross, income tax ${pct.format(effective)} percent`}>
              <div className="h-full bg-gradient-to-r from-brand-600 to-brand-400 transition-[width] duration-500" style={{ width: share(takeHome) }} />
              <div className="h-full bg-gold-400 transition-[width] duration-500" style={{ width: share(monthlyTax) }} />
              <div className="h-full bg-ivory/50 transition-[width] duration-500" style={{ width: share(eobi) }} />
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-ivory/55">
              <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-400" aria-hidden />Take-home</li>
              <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold-400" aria-hidden />Income tax</li>
              <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ivory/50" aria-hidden />EOBI</li>
            </ul>
          </div>
          <dl className="mt-4 divide-y divide-ivory/10 rounded-3xl border border-ivory/10 bg-ivory/[0.03] px-5 sm:px-7">
            {[
              { k: "Income tax, per month", v: monthlyTax, id: "calc-monthly-tax" },
              { k: "Income tax, per year", v: annualTax, id: "calc-annual-tax" },
              { k: "EOBI, employee share", v: eobi, id: "calc-eobi" },
              { k: "Annual taxable income", v: annual, id: "calc-annual" },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-[14px] text-ivory/60">{r.k}</dt>
                <dd className="shrink-0 text-right font-display text-xl font-light text-ivory/90 tabular-nums" data-testid={r.id}><span className="mr-1.5 font-sans text-[10px] font-medium tracking-widest text-ivory/40">PKR</span>{pkr.format(r.v)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 py-4">
              <dt className="text-[14px] text-ivory/60">Effective tax rate</dt>
              <dd className="font-display text-xl font-light text-gold-200 tabular-nums">{pct.format(effective)}%</dd>
            </div>
          </dl>
        </div>
      </div>
      <p id={`${id}-note`} className="relative mt-7 border-t border-ivory/10 pt-5 text-[13px] leading-relaxed text-ivory/50">
        An estimate, not tax advice. It applies the FY 2025-26 salaried income-tax slabs to twelve months of this gross salary (taxable income = salary × 12) and deducts the EOBI employee share of PKR {EOBI_EMPLOYEE}. It ignores exemptions, surcharge, provident fund, tax credits and other deductions. In NexHR you can edit the slabs and amounts in Settings when the rules change.
      </p>
    </div>
  );
}
