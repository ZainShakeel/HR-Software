"use client";
import { useId, useState } from "react";
import { calcAnnualTax, type TaxSlabLike } from "@/lib/payroll/calc";
import { formatCurrency, fromUsd } from "@/lib/currency";
import { cn } from "@/lib/format";
import { useCurrency } from "./currency";

const EOBI_EMPLOYEE = 370;
const MIN = 25_000, MAX = 1_000_000, STEP = 5_000, HARD_MAX = 10_000_000;
const pkr = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const short = (n: number) => (n >= 1_000_000 ? `${pct.format(n / 1_000_000)}M` : `${pkr.format(n / 1000)}K`);

/** Pakistan mode (PKR): salary and income-tax estimate computed with the same slab function the payroll engine uses. */
function PakistanCalculator({ slabs }: { slabs: TaxSlabLike[] }) {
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
    <div data-calc-mode="pakistan">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0">
          <label htmlFor={`${id}-n`} className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">Monthly gross salary</label>
          <div className="mt-3 flex items-baseline gap-3 border-b-2 border-line pb-2 transition-colors focus-within:border-brand-500">
            <span className="text-sm font-semibold text-muted">PKR</span>
            <input id={`${id}-n`} type="text" inputMode="numeric" autoComplete="off" value={text ? pkr.format(Number(text)) : ""} onChange={(e) => onType(e.target.value)} onBlur={() => set(salary)}
              aria-describedby={`${id}-note`} placeholder="0"
              className="h-16 w-full min-w-0 bg-transparent font-display text-[44px] font-light leading-none tracking-[-0.03em] text-ink tabular-nums placeholder:text-muted/50 focus:outline-none sm:text-[60px]" />
          </div>
          <input type="range" aria-label="Monthly gross salary slider" min={MIN} max={MAX} step={STEP} value={sliderValue} onChange={(e) => set(Number(e.target.value))}
            aria-valuetext={`PKR ${pkr.format(sliderValue)}`} className="mk-range mt-4" style={{ "--p": `${p}%` } as React.CSSProperties} />
          <div className="flex justify-between text-[12px] tabular-nums text-muted"><span>{short(MIN)}</span><span>{short(MAX)}</span></div>

          <div className="mt-5 flex flex-wrap gap-2">
            {[60_000, 100_000, 150_000, 250_000, 500_000].map((v) => (
              <button key={v} type="button" onClick={() => set(v)} aria-pressed={salary === v}
                className={cn("h-11 rounded-full px-5 text-[13px] font-semibold tabular-nums transition-colors", salary === v ? "bg-noir-900 text-white" : "bg-white text-muted ring-1 ring-line hover:text-ink hover:ring-brand-300")}>
                {short(v)}
              </button>
            ))}
          </div>

          <div className="mt-10">
            <p className="text-[13px] font-semibold text-ink">Salaried slabs, FY 2025-26</p>
            <ol className="mt-3 text-[12px] sm:text-[13px]">
              {sorted.map((s, i) => (
                <li key={s.minIncome} aria-current={i === activeIdx && annual > 0 ? "true" : undefined}
                  className={cn("flex items-center justify-between gap-3 rounded-lg px-3 py-2 tabular-nums transition-colors duration-300", i === activeIdx && annual > 0 ? "bg-brand-600 font-semibold text-white" : "text-muted")}>
                  <span>{s.maxIncome == null ? `Above ${short(s.minIncome)}` : s.minIncome === 0 ? `Up to ${short(s.maxIncome)}` : `${short(s.minIncome)} to ${short(s.maxIncome)}`}</span>
                  <span className="text-right">{s.ratePercent === 0 ? "No tax" : `${s.fixedTax > 0 ? `${pkr.format(s.fixedTax)} + ` : ""}${s.ratePercent}% above ${short(s.minIncome)}`}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mk-dark mk-navy min-w-0 self-start overflow-hidden rounded-3xl p-6 shadow-[0_40px_80px_-36px_rgba(56,72,224,.75)] sm:p-10" aria-live="polite" aria-atomic="true">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">Estimated take-home, per month</p>
          <p className="mt-4 break-words font-display text-[44px] font-light leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[60px]" data-testid="calc-takehome">
            <span className="mr-2 text-sm font-semibold tracking-normal text-white/60">PKR</span>{pkr.format(takeHome)}
          </p>
          <div className="mt-7 flex h-2 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`Take-home ${pct.format(salary > 0 ? (takeHome / salary) * 100 : 0)} percent of gross, income tax ${pct.format(effective)} percent`}>
            <div className="h-full bg-brand-400 transition-[width] duration-300" style={{ width: share(takeHome) }} />
            <div className="h-full bg-white transition-[width] duration-300" style={{ width: share(monthlyTax) }} />
            <div className="h-full bg-white/40 transition-[width] duration-300" style={{ width: share(eobi) }} />
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-white/70">
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand-400" aria-hidden />Take-home</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-white" aria-hidden />Income tax</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-white/40" aria-hidden />EOBI</li>
          </ul>
          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {[
              { k: "Income tax, per month", v: monthlyTax, id: "calc-monthly-tax" },
              { k: "Income tax, per year", v: annualTax, id: "calc-annual-tax" },
              { k: "EOBI, employee share", v: eobi, id: "calc-eobi" },
              { k: "Annual taxable income", v: annual, id: "calc-annual" },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-[14px] text-white/70">{r.k}</dt>
                <dd className="shrink-0 text-right font-display text-[17px] font-semibold text-white tabular-nums" data-testid={r.id}><span className="mr-1.5 font-sans text-[11px] font-medium text-white/55">PKR</span>{pkr.format(r.v)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 py-3.5">
              <dt className="text-[14px] text-white/70">Effective tax rate</dt>
              <dd className="font-display text-[17px] font-semibold text-brand-300 tabular-nums">{pct.format(effective)}%</dd>
            </div>
          </dl>
        </div>
      </div>
      <p id={`${id}-note`} className="mt-10 max-w-4xl text-[13px] leading-relaxed text-muted">
        Pakistan mode, shown because PKR is selected. An estimate, not tax advice. It applies the FY 2025-26 salaried income-tax slabs to twelve months of this gross salary (taxable income = salary × 12) and deducts the EOBI employee share of PKR {EOBI_EMPLOYEE}. It ignores exemptions, surcharge, provident fund, tax credits and other deductions. In NexHR you can edit the slabs and amounts in Settings when the rules change.
      </p>
    </div>
  );
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const label = "text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600";

/** Generic mode (any currency except PKR): flat-rate estimate with adjustable tax and deduction percentages. */
function GenericCalculator() {
  const id = useId();
  const { code, info, setCode } = useCurrency();
  const min = fromUsd(500, code), max = fromUsd(20_000, code), step = Math.max(info.step, fromUsd(50, code));
  const presets = [2_000, 3_000, 4_000, 6_000, 10_000].map((v) => fromUsd(v, code));
  const [salary, setSalary] = useState(() => fromUsd(4_000, code));
  const [text, setText] = useState(() => String(fromUsd(4_000, code)));
  const [taxRate, setTaxRate] = useState(15);
  const [otherRate, setOtherRate] = useState(5);

  const set = (n: number) => { const v = Math.max(0, Math.min(max * 10, Math.round(n) || 0)); setSalary(v); setText(String(v)); };
  const onType = (raw: string) => {
    const digits = raw.replace(/[^\d]/g, "").slice(0, 9);
    setText(digits);
    setSalary(Math.min(max * 10, Number(digits) || 0));
  };
  const money = (n: number) => formatCurrency(Math.round(n), code);

  const tax = (salary * taxRate) / 100;
  const other = (salary * otherRate) / 100;
  const takeHome = Math.max(0, salary - tax - other);
  const sliderValue = Math.max(min, Math.min(max, salary));
  const p = ((sliderValue - min) / (max - min)) * 100;
  const share = (n: number) => (salary > 0 ? `${Math.max(0, (n / salary) * 100)}%` : "0%");
  const rate = (name: string, value: number, onChange: (n: number) => void, top: number, testId: string) => (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={`${id}-${testId}`} className="text-[14px] font-medium text-ink">{name}</label>
        <span className="font-display text-[22px] font-light tabular-nums text-ink">{value}%</span>
      </div>
      <input id={`${id}-${testId}`} data-testid={testId} type="range" min={0} max={top} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={`${value} percent`} className="mk-range" style={{ "--p": `${(value / top) * 100}%` } as React.CSSProperties} />
    </div>
  );

  return (
    <div data-calc-mode="generic">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <div className="min-w-0">
          <label htmlFor={`${id}-n`} className={label}>Monthly gross salary</label>
          <div className="mt-3 flex items-baseline gap-3 border-b-2 border-line pb-2 transition-colors focus-within:border-brand-500">
            <span className="text-sm font-semibold text-muted">{info.symbol}</span>
            <input id={`${id}-n`} type="text" inputMode="numeric" autoComplete="off" value={text ? pkr.format(Number(text)) : ""} onChange={(e) => onType(e.target.value)} onBlur={() => set(salary)}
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

          <div className="mt-10 grid gap-6 sm:grid-cols-2 sm:gap-8">
            {rate("Income tax rate", taxRate, setTaxRate, 50, "calc-tax-rate")}
            {rate("Other deductions", otherRate, setOtherRate, 30, "calc-other-rate")}
          </div>
          <button type="button" data-testid="calc-switch-pkr" onClick={() => setCode("PKR")} className="mt-8 inline-flex min-h-11 items-center text-left text-[14px] font-semibold text-brand-600 underline-offset-4 hover:text-brand-800 hover:underline">
            Pakistan? Switch to PKR for the built-in tax slabs
          </button>
        </div>

        <div className="mk-dark mk-navy min-w-0 self-start overflow-hidden rounded-3xl p-6 shadow-[0_40px_80px_-36px_rgba(56,72,224,.75)] sm:p-10" aria-live="polite" aria-atomic="true">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">Estimated take-home, per month</p>
          <p className="mt-4 break-words font-display text-[44px] font-light leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[60px]" data-testid="calc-takehome">{money(takeHome)}</p>
          <div className="mt-7 flex h-2 overflow-hidden rounded-full bg-white/10" role="img" aria-label={`Take-home ${pct.format(salary > 0 ? (takeHome / salary) * 100 : 0)} percent of gross, income tax ${taxRate} percent, other deductions ${otherRate} percent`}>
            <div className="h-full bg-brand-400 transition-[width] duration-300" style={{ width: share(takeHome) }} />
            <div className="h-full bg-white transition-[width] duration-300" style={{ width: share(tax) }} />
            <div className="h-full bg-white/40 transition-[width] duration-300" style={{ width: share(other) }} />
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-white/70">
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand-400" aria-hidden />Take-home</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-white" aria-hidden />Income tax</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-white/40" aria-hidden />Other deductions</li>
          </ul>
          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {[
              { k: "Income tax, per month", v: tax, id: "calc-monthly-tax" },
              { k: "Other deductions, per month", v: other, id: "calc-other" },
              { k: "Take-home, per year", v: takeHome * 12, id: "calc-annual-takehome" },
              { k: "Gross salary, per year", v: salary * 12, id: "calc-annual" },
            ].map((r) => (
              <div key={r.k} className="flex items-baseline justify-between gap-4 py-3.5">
                <dt className="text-[14px] text-white/70">{r.k}</dt>
                <dd className="shrink-0 text-right font-display text-[17px] font-semibold text-white tabular-nums" data-testid={r.id}>{money(r.v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <p id={`${id}-note`} className="mt-10 max-w-4xl text-[13px] leading-relaxed text-muted">
        Estimate with flat rates. In NexHR you set your own tax slabs and statutory deductions per company. This is not tax advice.
      </p>
    </div>
  );
}

/** Payroll calculator: Pakistan's salaried slabs when PKR is selected, a flat-rate estimate in any other currency. */
export function TaxCalculator({ slabs }: { slabs: TaxSlabLike[] }) {
  const { code } = useCurrency();
  return code === "PKR" ? <PakistanCalculator slabs={slabs} /> : <GenericCalculator key={code} />;
}
