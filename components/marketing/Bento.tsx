import Link from "next/link";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { cn } from "@/lib/format";
import { MODULES, type ModuleInfo } from "./content";

const mini = "rounded-lg border border-line bg-canvas";

function PayrollMini() {
  const rows = [["Basic salary", "90,000"], ["Allowances", "60,000"], ["Income tax", "− 6,000"], ["EOBI", "− 370"]];
  return (
    <div className={cn(mini, "mt-6 p-4")} aria-hidden>
      <div className="flex items-center justify-between text-[12px] font-semibold text-ink"><span>Payslip, sample</span><span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">Approved</span></div>
      <dl className="mt-2 divide-y divide-line text-[13px]">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2"><dt className="text-muted">{k}</dt><dd className="tabular-nums text-ink">{v}</dd></div>)}
      </dl>
      <div className="flex items-baseline justify-between gap-3 border-t border-ink pt-3">
        <span className="text-[13px] font-semibold text-ink">Net pay</span>
        <span className="font-display text-[22px] font-bold leading-none tracking-tight text-ink tabular-nums"><span className="mr-1 text-[11px] font-semibold text-muted">PKR</span>143,630</span>
      </div>
    </div>
  );
}

function AttendanceMini() {
  const days = [["Mon", "09:02", "ok"], ["Tue", "08:57", "ok"], ["Wed", "09:21", "late"], ["Thu", "09:00", "ok"], ["Fri", "08:49", "ok"]];
  return (
    <div className={cn(mini, "mt-6 p-4")} aria-hidden>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px] text-muted"><span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />Head office · 150 m radius</span><span>Grace 15 min</span></div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {days.map(([d, t, s]) => (
          <div key={d} className="rounded-md border border-line bg-white px-1 py-2 text-center">
            <p className="text-[11px] text-muted">{d}</p>
            <p className={cn("mt-0.5 text-[12px] font-semibold tabular-nums", s === "late" ? "text-amber-700" : "text-ink")}>{t}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LeaveMini() {
  const bal = [["Annual", 8, 14], ["Casual", 6, 10], ["Sick", 7, 8]] as const;
  return (
    <div className={cn(mini, "mt-6 space-y-3 p-4")} aria-hidden>
      {bal.map(([n, left, total]) => (
        <div key={n} className="grid grid-cols-[56px_1fr_auto] items-center gap-3 text-[12px]">
          <span className="text-ink">{n}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-brand-600" style={{ width: `${(left / total) * 100}%` }} /></span>
          <span className="tabular-nums text-muted">{left} of {total}</span>
        </div>
      ))}
    </div>
  );
}

function PeopleMini() {
  return (
    <div className={cn(mini, "mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 p-4")} aria-hidden>
      <div className="flex -space-x-2">
        {["AK", "BR", "SM", "UF"].map((i) => <span key={i} className="grid h-8 w-8 place-items-center rounded-full border-2 border-canvas bg-brand-100 text-[10px] font-semibold text-brand-800">{i}</span>)}
        <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-canvas bg-white text-[10px] font-medium text-muted">+38</span>
      </div>
      <p className="text-[12px] text-muted">Profiles, documents, job history and reporting lines</p>
    </div>
  );
}

function ReportsMini() {
  const jobs = [["Attendance closed for the day", "Daily"], ["Monthly leave accrual added", "Monthly"], ["Draft payroll generated", "Pay day"]];
  return (
    <ul className={cn(mini, "mt-6 divide-y divide-line px-4")} aria-hidden>
      {jobs.map(([j, w]) => <li key={j} className="flex items-center gap-2.5 py-2.5 text-[12px] text-ink"><Check className="h-3.5 w-3.5 shrink-0 text-brand-600" /><span className="min-w-0 flex-1">{j}</span><span className="text-muted">{w}</span></li>)}
    </ul>
  );
}

const PREVIEW: Record<string, () => React.ReactElement> = { payroll: PayrollMini, attendance: AttendanceMini, leave: LeaveMini, "core-hr": PeopleMini, reports: ReportsMini };
/** Card order and footprint in the 4-column grid (5 rows, 20 cells). */
const LAYOUT: { id: string; span: string }[] = [
  { id: "payroll", span: "md:col-span-2 lg:row-span-2" },
  { id: "attendance", span: "md:col-span-2" },
  { id: "leave", span: "md:col-span-2" },
  { id: "core-hr", span: "md:col-span-2" },
  { id: "recruitment", span: "" },
  { id: "onboarding", span: "" },
  { id: "performance", span: "" },
  { id: "loans-expenses", span: "" },
  { id: "reports", span: "md:col-span-2" },
  { id: "assets", span: "" },
  { id: "documents", span: "" },
  { id: "helpdesk", span: "" },
];

/** Grid of the twelve modules. Larger cards carry a small product preview. */
export function Bento() {
  const byId = new Map<string, ModuleInfo>(MODULES.map((m) => [m.id, m]));
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {LAYOUT.map(({ id, span }) => {
        const m = byId.get(id);
        if (!m) return null;
        const Preview = PREVIEW[id];
        const big = id === "payroll";
        return (
          <li key={id} className={cn("flex", span)}>
            <Link href={`/features#${m.id}`} className="group flex w-full flex-col rounded-xl border border-line bg-white p-5 transition-colors hover:border-brand-300 sm:p-6">
              <m.icon className="h-5 w-5 text-brand-600" aria-hidden />
              <h3 className={cn("mt-4 font-display font-bold tracking-tight text-ink group-hover:text-brand-700", big ? "text-[24px] leading-tight" : "text-[17px] leading-snug")}>{m.title}</h3>
              <p className={cn("mt-1.5 leading-relaxed text-muted", big ? "max-w-md text-[15px]" : "text-[14px]")}>{m.short}</p>
              {big && (
                <ul className="mt-5 hidden space-y-2.5 text-[14px] text-ink lg:block">
                  {m.bullets.slice(1, 5).map((b) => <li key={b} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{b}</li>)}
                </ul>
              )}
              {Preview && <div className="mt-auto"><Preview /></div>}
            </Link>
          </li>
        );
      })}
      <li className="flex">
        <Link href="/features" className="group flex w-full flex-col justify-between rounded-xl border border-line bg-canvas p-5 transition-colors hover:border-brand-300 sm:p-6">
          <p className="font-display text-[17px] font-bold leading-snug tracking-tight text-ink">All twelve modules, in detail</p>
          <p className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-brand-600 group-hover:text-brand-800">See every feature<ArrowRight className="h-4 w-4" aria-hidden /></p>
        </Link>
      </li>
    </ul>
  );
}
