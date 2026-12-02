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
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="min-w-0 p-5 sm:p-8">
          <label htmlFor={`${id}-n`} className="text-[13px] font-semibold text-ink">Monthly gross salary</label>
          <div className="mt-2 flex items-baseline gap-2 rounded-lg border border-line bg-white px-4 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
            <span className="text-sm font-semibold text-muted">PKR</span>
            <input id={`${id}-n`} type="text" inputMode="numeric" autoComplete="off" value={text ? pkr.format(Number(text)) : ""} onChange={(e) => onType(e.target.value)} onBlur={() => set(salary)}
              aria-describedby={`${id}-note`} placeholder="0"
              className="h-14 w-full min-w-0 bg-transparent font-display text-[28px] font-bold leading-none tracking-tight text-ink tabular-nums placeholder:text-muted/50 focus:outline-none sm:text-[32px]" />
          </div>
          <input type="range" aria-label="Monthly gross salary slider" min={MIN} max={MAX} step={STEP} value={sliderValue} onChange={(e) => set(Number(e.target.value))}
            aria-valuetext={`PKR ${pkr.format(sliderValue)}`} className="mk-range mt-2" style={{ "--p": `${p}%` } as React.CSSProperties} />
          <div className="flex justify-between text-[12px] tabular-nums text-muted"><span>{short(MIN)}</span><span>{short(MAX)}</span></div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[60_000, 100_000, 150_000, 250_000, 500_000].map((v) => (
              <button key={v} type="button" onClick={() => set(v)} aria-pressed={salary === v}
                className={cn("h-11 rounded-lg border px-4 text-[13px] font-medium tabular-nums transition-colors", salary === v ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-muted hover:border-[#c8ccd6] hover:text-ink")}>
                {short(v)}
              </button>
            ))}
          </div>

          <div className="mt-8">
            <p className="text-[13px] font-semibold text-ink">Salaried slabs, FY 2025-26</p>
            <ol className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line text-[12px] sm:text-[13px]">
              {sorted.map((s, i) => (
                <li key={s.minIncome} aria-current={i === activeIdx && annual > 0 ? "true" : undefined}
                  className={cn("flex items-center justify-between gap-3 px-3 py-2 tabular-nums transition-colors", i === activeIdx && annual > 0 ? "bg-brand-50 font-semibold text-brand-800" : "text-muted")}>
                  <span>{s.maxIncome == null ? `Above ${short(s.minIncome)}` : s.minIncome === 0 ? `Up to ${short(s.maxIncome)}` : `${short(s.minIncome)} to ${short(s.maxIncome)}`}</span>
                  <span className="text-right">{s.ratePercent === 0 ? "No tax" : `${s.fixedTax > 0 ? `${pkr.format(s.fixedTax)} + ` : ""}${s.ratePercent}% above ${short(s.minIncome)}`}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="min-w-0 border-t border-line bg-canvas p-5 sm:p-8 lg:border-l lg:border-t-0" aria-live="polite" aria-atomic="true">
          <p className="text-[13px] font-semibold text-ink">Estimated take-home, per month</p>
          <p className="mt-2 break-words font-display text-[36px] font-bold leading-none tracking-tight text-ink tabular-nums sm:text-[44px]" data-testid="calc-takehome">
            <span className="mr-2 text-sm font-semibold text-muted">PKR</span>{pkr.format(takeHome)}
          </p>
          <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-line" role="img" aria-label={`Take-home ${pct.format(salary > 0 ? (takeHome / salary) * 100 : 0)} percent of gross, income tax ${pct.format(effective)} percent`}>
            <div className="h-full bg-brand-600 transition-[width] duration-300" style={{ width: share(takeHome) }} />
            <div className="h-full bg-brand-300 transition-[width] duration-300" style={{ width: share(monthlyTax) }} />
            <div className="h-full bg-ink/40 transition-[width] duration-300" style={{ width: share(eobi) }} />
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted">
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand-600" aria-hidden />Take-home</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand-300" aria-hidden />Income tax</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-ink/40" aria-hidden />EOBI</li>
          </ul>
          <dl className="mt-6 divide-y divide-line rounded-lg border border-line bg-white px-4">
            {[
              { k: "Income tax, per month", v: monthlyTax, id: "calc-monthly-tax" },
              { k: "Income tax, per year", v: annualTax, id: "calc-annual-tax" },
              { k: "EOBI, employee share", v: eobi, id: "calc-eobi" },
              { k: "Annual taxable income", v: annual, id: "calc-annual" },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-[14px] text-muted">{r.k}</dt>
                <dd className="shrink-0 text-right text-[15px] font-semibold text-ink tabular-nums" data-testid={r.id}><span className="mr-1.5 text-[11px] font-medium text-muted">PKR</span>{pkr.format(r.v)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-[14px] text-muted">Effective tax rate</dt>
              <dd className="text-[15px] font-semibold text-brand-700 tabular-nums">{pct.format(effective)}%</dd>
            </div>
          </dl>
        </div>
      </div>
      <p id={`${id}-note`} className="border-t border-line px-5 py-4 text-[13px] leading-relaxed text-muted sm:px-8">
        An estimate, not tax advice. It applies the FY 2025-26 salaried income-tax slabs to twelve months of this gross salary (taxable income = salary × 12) and deducts the EOBI employee share of PKR {EOBI_EMPLOYEE}. It ignores exemptions, surcharge, provident fund, tax credits and other deductions. In NexHR you can edit the slabs and amounts in Settings when the rules change.
      </p>
    </div>
  );
}
