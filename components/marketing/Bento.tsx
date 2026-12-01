import Link from "next/link";
import { ArrowUpRight, Check, MapPin } from "lucide-react";
import { cn } from "@/lib/format";
import { MODULES, type ModuleInfo } from "./content";

const mini = "rounded-2xl border border-ivory/10 bg-noir-950/50";

function PayrollMini() {
  const rows = [["Basic salary", "90,000"], ["Allowances", "60,000"], ["Income tax", "− 6,000"], ["EOBI", "− 370"]];
  return (
    <div className={cn(mini, "mt-8 p-4 sm:p-5")} aria-hidden>
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/45"><span>Payslip · sample</span><span className="rounded-full border border-gold-400/30 px-2 py-0.5 text-gold-200">Approved</span></div>
      <dl className="mt-3 divide-y divide-ivory/10 text-[13px]">
        {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2.5"><dt className="text-ivory/60">{k}</dt><dd className="tabular-nums text-ivory/85">{v}</dd></div>)}
      </dl>
      <div className="mt-3 flex items-end justify-between gap-3 rounded-xl border border-gold-400/30 bg-gold-400/[0.07] px-3.5 py-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-200">Net pay</span>
        <span className="font-display text-[26px] font-light leading-none text-ivory tabular-nums"><span className="mr-1.5 font-sans text-[10px] font-medium tracking-widest text-gold-300">PKR</span>143,630</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px] uppercase tracking-wider text-ivory/45">
        {["Draft", "Approved", "Paid"].map((s, i) => (
          <span key={s} className={cn("rounded-full border py-1.5", i < 2 ? "border-brand-400/30 bg-brand-500/10 text-brand-300" : "border-ivory/10")}>{s}</span>
        ))}
      </div>
    </div>
  );
}

function AttendanceMini() {
  const days = [["M", "09:02", "ok"], ["T", "08:57", "ok"], ["W", "09:21", "late"], ["T", "09:00", "ok"], ["F", "08:49", "ok"]];
  return (
    <div className={cn(mini, "mt-6 p-4")} aria-hidden>
      <div className="flex items-center justify-between gap-3 text-[11px] text-ivory/55"><span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-gold-300" />Head office · 150 m radius</span><span>Grace 15 min</span></div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {days.map(([d, t, s], i) => (
          <div key={i} className={cn("rounded-xl border px-1 py-2.5 text-center", s === "late" ? "border-gold-400/35 bg-gold-400/10" : "border-brand-400/25 bg-brand-500/10")}>
            <p className="text-[10px] uppercase tracking-wider text-ivory/45">{d}</p>
            <p className={cn("mt-1 text-[12px] font-medium tabular-nums", s === "late" ? "text-gold-200" : "text-brand-300")}>{t}</p>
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
        <div key={n} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 text-[12px]">
          <span className="text-ivory/65">{n}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-ivory/10"><span className="block h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300" style={{ width: `${(left / total) * 100}%` }} /></span>
          <span className="tabular-nums text-ivory/50">{left} / {total}</span>
        </div>
      ))}
    </div>
  );
}

function PeopleMini() {
  return (
    <div className={cn(mini, "mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 p-4")} aria-hidden>
      <div className="flex -space-x-2.5">
        {["AK", "BR", "SM", "UF"].map((i) => <span key={i} className="grid h-9 w-9 place-items-center rounded-full border border-gold-400/40 bg-noir-800 text-[10px] font-semibold text-gold-200">{i}</span>)}
        <span className="grid h-9 w-9 place-items-center rounded-full border border-ivory/15 bg-noir-900 text-[10px] text-ivory/60">+38</span>
      </div>
      <p className="text-[12px] text-ivory/55">Profiles, documents, job history and reporting lines</p>
    </div>
  );
}

function ReportsMini() {
  const jobs = ["Attendance closed for the day", "Monthly leave accrual added", "Draft payroll generated"];
  return (
    <ul className={cn(mini, "mt-6 divide-y divide-ivory/10 px-4")} aria-hidden>
      {jobs.map((j) => <li key={j} className="flex items-center gap-2.5 py-2.5 text-[12px] text-ivory/70"><Check className="h-3.5 w-3.5 shrink-0 text-brand-300" />{j}</li>)}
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

/** Bento grid of the twelve modules. Large cards carry a small product preview. */
export function Bento() {
  const byId = new Map<string, ModuleInfo>(MODULES.map((m) => [m.id, m]));
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {LAYOUT.map(({ id, span }, i) => {
        const m = byId.get(id);
        if (!m) return null;
        const Preview = PREVIEW[id];
        const big = id === "payroll";
        return (
          <li key={id} data-reveal style={{ "--d": `${(i % 4) * 70}ms` } as React.CSSProperties} className={cn("flex", span)}>
            <Link href={`/features#${m.id}`} data-glow className="mk-glass mk-lift group flex w-full flex-col rounded-[26px] p-6 hover:border-gold-400/40 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-gold-400/35 bg-noir-950/40 text-gold-300"><m.icon className="h-5 w-5" aria-hidden /></span>
                <ArrowUpRight className="h-5 w-5 text-ivory/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-300" aria-hidden />
              </div>
              <h3 className={cn("mt-5 font-display font-light tracking-tight text-ivory/90", big ? "text-[32px] leading-[1.05] sm:text-[40px]" : "text-2xl leading-tight")}>{m.title}</h3>
              <p className={cn("mt-2.5 leading-relaxed text-ivory/60", big ? "max-w-md text-base" : "text-[14px]")}>{m.short}</p>
              {big && (
                <ul className="mt-6 hidden space-y-2.5 text-[14px] text-ivory/70 lg:block">
                  {m.bullets.slice(1, 5).map((b) => <li key={b} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />{b}</li>)}
                </ul>
              )}
              {Preview && <div className="mt-auto"><Preview /></div>}
            </Link>
          </li>
        );
      })}
      <li data-reveal style={{ "--d": "210ms" } as React.CSSProperties} className="flex">
        <Link href="/features" className="mk-lift group flex w-full flex-col justify-between rounded-[26px] border border-gold-400/40 bg-gradient-to-b from-gold-400/[0.14] to-gold-400/[0.03] p-6 sm:p-7">
          <p className="font-display text-[56px] font-light leading-none text-gold-200">12</p>
          <div className="mt-8">
            <p className="font-display text-2xl font-light leading-tight tracking-tight text-ivory/90">modules, <em className="italic text-gold-200">one</em> employee record</p>
            <p className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-gold-200">See every feature<ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></p>
          </div>
        </Link>
      </li>
    </ul>
  );
}
