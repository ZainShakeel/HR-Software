import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/format";
import { MODULES, type ModuleInfo } from "./content";
import { Money } from "./currency";

/** Sample payslip, in USD. */
const PAY = { gross: 4_800, tax: 620, other: 180 };

/** Net pay with a split bar, shown on the navy payroll card. */
function PayrollVisual() {
  return (
    <div className="mt-10" aria-hidden>
      <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-brand-300">Net pay, sample payslip</p>
      <p className="mt-3 font-display text-[44px] font-light leading-none tracking-[-0.03em] text-white tabular-nums sm:text-[56px]"><Money usd={PAY.gross - PAY.tax - PAY.other} /></p>
      <div className="mt-6 flex h-1.5 overflow-hidden rounded-full bg-white/10"><span className="h-full w-[83.3%] bg-brand-400" /><span className="h-full w-[12.9%] bg-white" /><span className="h-full w-[3.8%] bg-white/40" /></div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-white/70"><span>Gross <Money usd={PAY.gross} /></span><span>Income tax <Money usd={PAY.tax} /></span><span>Deductions <Money usd={PAY.other} /></span></div>
    </div>
  );
}

/** Five days of check-ins as a small bar chart. */
function AttendanceVisual() {
  const days = [["M", 84], ["T", 92], ["W", 58], ["T", 88], ["F", 96]] as const;
  return (
    <div className="mt-8 flex max-w-[260px] items-end gap-5" aria-hidden>
      {days.map(([d, h], i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-2">
          <span className="flex h-20 items-end"><span className={cn("w-3 rounded-full", h < 70 ? "bg-brand-200" : "bg-brand-600")} style={{ height: `${h}%` }} /></span>
          <span className="text-[12px] text-muted">{d}</span>
        </div>
      ))}
    </div>
  );
}

/** Leave balance as a progress ring. */
function LeaveVisual() {
  const r = 30, c = 2 * Math.PI * r, left = 8, total = 14;
  return (
    <div className="mt-8 flex items-center gap-5" aria-hidden>
      <svg viewBox="0 0 72 72" className="h-[84px] w-[84px] -rotate-90">
        <circle cx="36" cy="36" r={r} fill="none" strokeWidth="7" className="stroke-brand-100" />
        <circle cx="36" cy="36" r={r} fill="none" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(left / total) * c} ${c}`} className="stroke-brand-600" />
      </svg>
      <p className="font-display text-[32px] font-light leading-none tracking-tight text-ink tabular-nums">{left}<span className="ml-1.5 text-[13px] font-normal tracking-normal text-muted">of {total} annual days left</span></p>
    </div>
  );
}

/** A few of the people in the directory. */
function PeopleVisual() {
  return (
    <div className="mt-8 flex items-center" aria-hidden>
      <div className="flex -space-x-2.5">
        {["MK", "DR", "SM", "OF"].map((i) => <span key={i} className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-white bg-brand-100 text-[12px] font-semibold text-brand-800">{i}</span>)}
        <span className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-white bg-noir-900 text-[12px] font-medium text-white">+38</span>
      </div>
    </div>
  );
}

const VISUAL: Record<string, () => React.ReactElement> = { payroll: PayrollVisual, attendance: AttendanceVisual, leave: LeaveVisual, "core-hr": PeopleVisual };
type Tone = "white" | "navy" | "blue";
/** Card order, footprint and surface in the 4-column grid (5 rows, 20 cells). */
const LAYOUT: { id: string; span: string; tone?: Tone }[] = [
  { id: "payroll", span: "md:col-span-2 lg:row-span-2", tone: "navy" },
  { id: "attendance", span: "md:col-span-2" },
  { id: "leave", span: "md:col-span-2" },
  { id: "core-hr", span: "md:col-span-2" },
  { id: "recruitment", span: "" },
  { id: "onboarding", span: "" },
  { id: "performance", span: "" },
  { id: "loans-expenses", span: "" },
  { id: "reports", span: "md:col-span-2", tone: "blue" },
  { id: "assets", span: "" },
  { id: "documents", span: "" },
  { id: "helpdesk", span: "" },
];

/** Grid of the twelve modules: a navy payroll card, a soft blue card and white cards, a few with a small visual. */
export function Bento() {
  const byId = new Map<string, ModuleInfo>(MODULES.map((m) => [m.id, m]));
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {LAYOUT.map(({ id, span, tone = "white" }, i) => {
        const m = byId.get(id);
        if (!m) return null;
        const Visual = VISUAL[id];
        const navy = tone === "navy";
        return (
          <li key={id} data-reveal style={{ "--d": `${(i % 4) * 60}ms` } as React.CSSProperties} className={cn("flex", span, i >= 6 && "max-md:hidden")}>
            <Link href={`/features#${m.id}`} className={cn("mk-lift group flex w-full flex-col rounded-3xl p-6 sm:p-8",
              navy ? "mk-dark mk-navy overflow-hidden" : tone === "blue" ? "bg-gradient-to-br from-brand-100 via-brand-50 to-white ring-1 ring-brand-100" : "mk-shadow bg-white ring-1 ring-line/70 hover:ring-brand-200")}>
              <div className="flex items-start justify-between gap-4">
                <span className={cn("grid h-12 w-12 place-items-center rounded-2xl", navy ? "bg-white/10 text-brand-200" : tone === "blue" ? "bg-white text-brand-600" : "bg-brand-50 text-brand-600")}><m.icon className="h-[22px] w-[22px]" aria-hidden /></span>
                <ArrowUpRight className={cn("h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5", navy ? "text-white/40 group-hover:text-white" : "text-ink/25 group-hover:text-brand-600")} aria-hidden />
              </div>
              <h3 className={cn("mt-6 font-display font-bold tracking-tight", navy ? "text-[30px] leading-tight text-white sm:text-[36px]" : "text-[19px] leading-snug text-ink")}>{m.title}</h3>
              <p className={cn("mt-2 leading-relaxed", navy ? "max-w-sm text-[15px] text-white/70" : "text-[14px] text-muted")}>{m.short}</p>
              {Visual && <div className="mt-auto"><Visual /></div>}
            </Link>
          </li>
        );
      })}
      <li data-reveal style={{ "--d": "180ms" } as React.CSSProperties} className="flex">
        <Link href="/features" className="mk-lift mk-dark group flex w-full flex-col justify-between rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-noir-800 p-6 sm:p-8">
          <p className="font-display text-[64px] font-light leading-none tracking-[-0.04em] text-white tabular-nums">12</p>
          <div className="mt-8">
            <p className="font-display text-[19px] font-bold leading-snug tracking-tight text-white">modules, one employee record</p>
            <p className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-white/90 group-hover:text-white">See every feature<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden /></p>
          </div>
        </Link>
      </li>
    </ul>
  );
}
