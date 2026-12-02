"use client";
import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatCurrency, fromUsd } from "@/lib/currency";
import { cn, round2 } from "@/lib/format";
import { LINE, computePayslip, type PayLine, type PayslipInput } from "@/lib/payroll/calc";
import { useCurrency } from "./currency";

/** Rules the product applies by default; every one of them is a company setting in NexHR. */
const DAYS_IN_MONTH = 30, LATES_PER_DAY = 3, OVERTIME_MULTIPLIER = 1.5, HOURS_PER_DAY = 8;
const ALLOWANCES = [
  { code: "HRA", name: "House rent allowance", key: "house" },
  { code: "MED", name: "Medical allowance", key: "medical" },
  { code: "UTIL", name: "Utilities allowance", key: "utilities" },
] as const;

interface Inputs {
  basic: number; house: number; medical: number; utilities: number;
  absent: number; unpaidLeave: number; lates: number; overtimeHours: number;
  bonus: number; loan: number; taxRate: number; pensionEmployee: number; pensionEmployer: number;
}
const MONTH = { absent: 0, unpaidLeave: 0, lates: 0, overtimeHours: 0, bonus: 0 };

/** Builds the engine input from the calculator fields and runs the product's own payslip function. */
function payslipFor(v: Inputs) {
  const input: PayslipInput = {
    daysInMonth: DAYS_IN_MONTH,
    policy: {
      perDayBasis: "CALENDAR", lateDeductionEnabled: true, latesPerDeductionDay: LATES_PER_DAY, absentDeductionEnabled: true,
      overtimeEnabled: true, overtimeMultiplier: OVERTIME_MULTIPLIER, workingHoursPerDay: HOURS_PER_DAY, taxEnabled: true,
      eobiEnabled: false, eobiEmployeeAmount: 0, eobiEmployerAmount: 0,
      pfEnabled: v.pensionEmployee > 0 || v.pensionEmployer > 0, pfEmployeePercent: v.pensionEmployee, pfEmployerPercent: v.pensionEmployer,
    },
    employee: { taxApplicable: true, eobiApplicable: false, pfApplicable: true },
    structure: {
      basic: v.basic,
      lines: ALLOWANCES.map((a, i) => ({ code: a.code, name: `${a.name} (${v[a.key]}%)`, type: "EARNING" as const, amount: (v.basic * v[a.key]) / 100, taxable: true, sortOrder: i })),
    },
    attendance: {
      notEmployedDays: 0, notEmployedWorkingDays: 0, workingDays: 22, present: Math.max(0, 22 - v.absent - v.unpaidLeave),
      absent: v.absent, paidLeave: 0, unpaidLeave: v.unpaidLeave, lateCount: v.lates, approvedOvertimeMinutes: v.overtimeHours * 60,
    },
    adjustments: v.bonus > 0 ? [{ id: "bonus", type: "EARNING", name: "Bonus / arrears", amount: v.bonus, taxable: true }] : [],
    expenses: [],
    loans: v.loan > 0 ? [{ id: "loan", type: "LOAN", installmentAmount: v.loan, balance: v.loan }] : [],
    // A flat rate is one open-ended slab; with no earlier months and none remaining, the month's tax is rate × taxable income.
    tax: { slabs: [{ minIncome: 0, maxIncome: null, fixedTax: 0, ratePercent: v.taxRate }], priorTaxable: 0, priorTax: 0, monthsRemainingAfter: 0 },
  };
  return computePayslip(input);
}

const ATTENDANCE_CODES: string[] = [LINE.ABSENT, LINE.UNPAID_LEAVE, LINE.LATE];
const lineName = (l: PayLine, v: Inputs) =>
  l.code === LINE.PF ? `Social security / pension (${v.pensionEmployee}% of basic)` : l.code === LINE.TAX ? `Income tax (${v.taxRate}%)` : l.code.startsWith(LINE.LOAN_PREFIX) ? "Loan instalment" : l.name;

/** Number field with minus / plus buttons. All three targets are 44px tall. */
function Stepper({ label, hint, value, onChange, step = 1, min = 0, max, unit, testId }: {
  label: string; hint?: string; value: number; onChange: (n: number) => void; step?: number; min?: number; max: number; unit?: string; testId: string;
}) {
  const id = useId();
  const set = (n: number) => onChange(Math.max(min, Math.min(max, round2(Number.isFinite(n) ? n : 0))));
  const btn = "grid h-11 w-11 shrink-0 place-items-center text-muted transition-colors hover:bg-canvas hover:text-ink disabled:opacity-40";
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-[13px] font-medium text-ink">{label}</label>
      <div className="mt-1.5 flex h-11 items-stretch overflow-hidden rounded-xl bg-white ring-1 ring-line transition-shadow focus-within:ring-2 focus-within:ring-brand-500">
        <button type="button" className={btn} onClick={() => set(value - step)} disabled={value <= min} aria-label={`Decrease ${label}`}><Minus className="h-4 w-4" aria-hidden /></button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1 border-x border-line px-2">
          <input id={id} data-testid={testId} type="number" inputMode="decimal" min={min} max={max} step={step} value={Number.isFinite(value) ? value : 0}
            onChange={(e) => set(e.target.value === "" ? 0 : Number(e.target.value))} aria-describedby={hint ? `${id}-h` : undefined}
            className="h-full w-full min-w-0 bg-transparent text-center text-[15px] font-semibold tabular-nums text-ink focus:outline-none" />
          {unit && <span className="shrink-0 text-[13px] text-muted">{unit}</span>}
        </div>
        <button type="button" className={btn} onClick={() => set(value + step)} disabled={value >= max} aria-label={`Increase ${label}`}><Plus className="h-4 w-4" aria-hidden /></button>
      </div>
      {hint && <p id={`${id}-h`} className="mt-1.5 text-[12px] leading-snug text-muted">{hint}</p>}
    </div>
  );
}

function Group({ n, title, note, children }: { n: number; title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-line pt-6">
      <legend className="float-left mb-4 flex w-full flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-[13px] font-semibold tabular-nums text-brand-600">0{n}</span>
        <span className="font-display text-[17px] font-bold tracking-tight text-ink">{title}</span>
        {note && <span className="text-[13px] text-muted sm:ml-auto">{note}</span>}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

function Calculator() {
  const { code, info } = useCurrency();
  const money = (n: number) => formatCurrency(round2(n), code);
  const basicStep = Math.max(info.step, fromUsd(50, code)), smallStep = Math.max(info.step, fromUsd(25, code));
  const defaults: Inputs = { basic: fromUsd(1_000, code), house: 45, medical: 10, utilities: 10, ...MONTH, loan: 0, taxRate: 10, pensionEmployee: 5, pensionEmployer: 5 };
  const [v, setV] = useState<Inputs>(defaults);
  const set = <K extends keyof Inputs>(k: K) => (n: number) => setV((p) => ({ ...p, [k]: n }));

  const scenarios: { id: string; label: string; values: Partial<Inputs> }[] = [
    { id: "full", label: "Full month", values: { ...MONTH } },
    { id: "absences", label: "2 absences + 3 lates", values: { ...MONTH, absent: 2, lates: 3 } },
    { id: "overtime", label: "Overtime + bonus", values: { ...MONTH, overtimeHours: 10, bonus: fromUsd(200, code) } },
  ];
  const isOn = (s: Partial<Inputs>) => (Object.keys(s) as (keyof Inputs)[]).every((k) => v[k] === s[k]);

  const r = payslipFor(v);
  const earnings = r.lines.filter((l) => l.type === "EARNING"), deductions = r.lines.filter((l) => l.type === "DEDUCTION");
  const attendanceCut = round2(deductions.filter((l) => ATTENDANCE_CODES.includes(l.code)).reduce((s, l) => s + l.amount, 0));
  const employer = round2(r.pfEmployer + r.eobiEmployer);
  const costToCompany = round2(r.totalEarnings - attendanceCut + employer);
  const hourly = r.perDayRate / HOURS_PER_DAY;
  const lateDays = Math.floor(v.lates / LATES_PER_DAY);

  const column = (title: string, lines: PayLine[], total: number, totalId: string, empty: string) => (
    <div className="min-w-0">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">{title}</p>
      <dl className="mt-3 divide-y divide-white/10 border-y border-white/10">
        {lines.length === 0 && <div className="py-3 text-[13px] text-white/60">{empty}</div>}
        {lines.map((l) => (
          <div key={l.code} className="mk-fade-in flex items-baseline justify-between gap-3 py-2.5">
            <dt className="min-w-0 text-[13px] leading-snug text-white/75">{lineName(l, v)}</dt>
            <dd data-testid={`ps-line-${l.code.split(":")[0]}`} className="shrink-0 text-[14px] font-medium tabular-nums text-white">{money(l.amount)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-baseline justify-between gap-3 pt-3">
        <span className="text-[13px] font-semibold text-white">Total {title.toLowerCase()}</span>
        <span data-testid={totalId} className="text-[15px] font-semibold tabular-nums text-white">{money(total)}</span>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Example months">
        <span className="mr-1 text-[13px] font-medium text-muted">Try a month:</span>
        {scenarios.map((s) => (
          <button key={s.id} type="button" data-testid={`scenario-${s.id}`} aria-pressed={isOn(s.values)} onClick={() => setV((p) => ({ ...p, ...s.values }))}
            className={cn("h-11 rounded-full px-5 text-[13px] font-semibold transition-colors", isOn(s.values) ? "bg-noir-900 text-white" : "bg-white text-muted ring-1 ring-line hover:text-ink hover:ring-brand-300")}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="min-w-0 space-y-8">
          <Group n={1} title="Salary structure" note={<>Monthly gross <strong data-testid="ps-gross" className="font-semibold tabular-nums text-ink">{money(r.grossSalary)}</strong></>}>
            <Stepper label={`Basic salary (${info.code})`} value={v.basic} onChange={set("basic")} step={basicStep} max={fromUsd(100_000, code)} testId="in-basic" />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stepper label="House rent" value={v.house} onChange={set("house")} step={5} max={100} unit="%" testId="in-house" />
              <Stepper label="Medical" value={v.medical} onChange={set("medical")} step={5} max={100} unit="%" testId="in-medical" />
              <Stepper label="Utilities" value={v.utilities} onChange={set("utilities")} step={5} max={100} unit="%" testId="in-utilities" />
            </div>
            <p className="mt-3 text-[12px] text-muted">Allowances are a percentage of basic salary.</p>
          </Group>

          <Group n={2} title="This month's attendance" note={<>{DAYS_IN_MONTH} days · per day <strong data-testid="ps-perday" className="font-semibold tabular-nums text-ink">{money(r.perDayRate)}</strong></>}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Stepper label="Absent days" value={v.absent} onChange={set("absent")} max={DAYS_IN_MONTH} unit="days" testId="in-absent" />
              <Stepper label="Unpaid leave" value={v.unpaidLeave} onChange={set("unpaidLeave")} max={DAYS_IN_MONTH} unit="days" testId="in-unpaid" />
              <Stepper label="Late arrivals" value={v.lates} onChange={set("lates")} max={31} unit="lates" testId="in-lates"
                hint={`Every ${LATES_PER_DAY} lates = 1 day deducted${v.lates > 0 ? ` (${lateDays} ${lateDays === 1 ? "day" : "days"} now)` : ""}.`} />
              <Stepper label="Approved overtime" value={v.overtimeHours} onChange={set("overtimeHours")} max={200} unit="hrs" testId="in-overtime"
                hint={`Paid at ${OVERTIME_MULTIPLIER}× the hourly rate of ${money(hourly)}.`} />
            </div>
          </Group>

          <Group n={3} title="Other items and statutory">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Stepper label={`Bonus or arrears (${info.code})`} value={v.bonus} onChange={set("bonus")} step={smallStep} max={fromUsd(100_000, code)} testId="in-bonus" />
              <Stepper label={`Loan instalment (${info.code})`} value={v.loan} onChange={set("loan")} step={smallStep} max={fromUsd(100_000, code)} testId="in-loan" />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stepper label="Income tax" value={v.taxRate} onChange={set("taxRate")} max={60} unit="%" testId="in-tax" hint="On taxable earnings after attendance deductions." />
              <Stepper label="Pension, employee" value={v.pensionEmployee} onChange={set("pensionEmployee")} max={30} unit="%" testId="in-pension" hint="Social security or pension, % of basic." />
              <Stepper label="Pension, employer" value={v.pensionEmployer} onChange={set("pensionEmployer")} max={30} unit="%" testId="in-employer" hint="Paid by the company, not deducted." />
            </div>
          </Group>
        </div>

        {/* The sticky wrapper is separate because the navy surface sets its own positioning. */}
        <div className="min-w-0 self-start lg:sticky lg:top-24">
        <div className="mk-dark mk-navy overflow-hidden rounded-3xl p-6 shadow-[0_40px_80px_-36px_rgba(56,72,224,.75)] sm:p-9" aria-live="polite" aria-atomic="false">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-[19px] font-bold tracking-tight text-white">Payslip</p>
              <p className="mt-1 text-[13px] text-white/60">Sample month · {r.paidDays} of {DAYS_IN_MONTH} days paid</p>
            </div>
            <span className="rounded-full bg-brand-500/30 px-3 py-1 text-[11px] font-semibold text-brand-100 ring-1 ring-brand-300/40">Draft</span>
          </div>

          <div className="mt-7 grid gap-8 sm:grid-cols-2 sm:gap-7">
            {column("Earnings", earnings, r.totalEarnings, "ps-earnings", "No earnings.")}
            {column("Deductions", deductions, r.totalDeductions, "ps-deductions", "No deductions this month.")}
          </div>

          <div className="mt-8 border-t border-white/15 pt-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-300">Net pay</p>
            <p data-testid="ps-net" className="mt-3 break-words font-display text-[44px] font-light leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[60px]">{money(r.netPay)}</p>
            {r.note && <p data-testid="ps-note" className="mt-3 text-[13px] text-brand-200">{r.note}</p>}
            <dl className="mt-6 space-y-2 text-[13px]">
              <div className="flex items-baseline justify-between gap-4"><dt className="text-white/65">Employer contribution ({v.pensionEmployer}% of basic)</dt><dd data-testid="ps-employer" className="tabular-nums text-white">{money(employer)}</dd></div>
              <div className="flex items-baseline justify-between gap-4"><dt className="text-white/65">Cost to company</dt><dd data-testid="ps-ctc" className="font-semibold tabular-nums text-white">{money(costToCompany)}</dd></div>
            </dl>
          </div>
        </div>
        </div>
      </div>
      <p className="mt-10 max-w-4xl text-[13px] leading-relaxed text-muted">
        Calculated in your browser with the same payslip function NexHR uses for a payroll run. Every rate and rule shown here, from allowances and the late rule to overtime, tax and statutory deductions, is configurable per company in the product. Cost to company is earnings less unpaid days, plus the employer contribution. An illustration, not tax advice.
      </p>
    </div>
  );
}

/** Payslip calculator in the visitor's currency, driven by the product's payroll function. */
export function TaxCalculator() {
  const { code } = useCurrency();
  // Remount on a currency change so the defaults and steps restart in the new currency.
  return <Calculator key={code} />;
}
