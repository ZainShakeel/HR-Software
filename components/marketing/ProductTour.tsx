"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Banknote, Briefcase, CalendarDays, Check, Clock, MapPin, Pause, Target, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/format";
import { useCurrency } from "./currency";

const chip = "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium";
const ok = "bg-brand-50 text-brand-700", warn = "bg-amber-50 text-amber-800", info = "bg-brand-50 text-brand-700", plain = "border border-line bg-white text-muted";
const cap = "text-[13px] font-semibold text-ink";
const box = "rounded-lg border border-line bg-white";

function PeoplePreview() {
  const rows = [
    { i: "AK", n: "Ayesha K.", r: "Finance Manager", d: "Finance", s: "Active" },
    { i: "BR", n: "Bilal R.", r: "Sales Executive", d: "Sales", s: "Probation" },
    { i: "SM", n: "Sana M.", r: "HR Officer", d: "People", s: "Active" },
    { i: "UF", n: "Usman F.", r: "Software Engineer", d: "Technology", s: "Active" },
  ];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={cn(cap, "whitespace-nowrap")}>Employee directory</p>
        <span className="whitespace-nowrap text-[12px] text-muted">42 people · 6 teams</span>
      </div>
      <ul className={cn(box, "divide-y divide-line")}>
        {rows.map((r) => (
          <li key={r.i} className="flex items-center gap-3 px-3.5 py-2.5">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-[11px] font-semibold text-brand-800">{r.i}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{r.n}</p>
              <p className="truncate text-[12px] text-muted">{r.r} · {r.d}</p>
            </div>
            <span className={cn(chip, r.s === "Active" ? ok : warn)}>{r.s}</span>
          </li>
        ))}
      </ul>
      <div className={cn(box, "flex flex-wrap items-center gap-x-4 gap-y-1.5 px-3.5 py-3 text-[12px] text-muted")}>
        <span>National ID on file</span><span>Tax number</span><span>Bank details</span><span>Reports to: Finance Manager</span>
      </div>
    </div>
  );
}

function AttendancePreview() {
  const codes = "P P P L P W W P P HD P P W W P P P P LV W W P A P P P W W".split(" ");
  const tone: Record<string, string> = {
    P: "bg-brand-50 text-brand-700", L: "bg-amber-50 text-amber-800", HD: "bg-amber-50 text-amber-800",
    A: "bg-red-50 text-red-700", LV: "bg-violet-50 text-violet-700", W: "bg-canvas text-[#9aa0b5]",
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={cap}>Month view, one employee</p>
        <span className="inline-flex items-center gap-1.5 text-[12px] text-muted"><MapPin className="h-3.5 w-3.5" aria-hidden />Geofence 150 m</span>
      </div>
      <div className={cn(box, "p-3")}>
        <div role="img" aria-label="Sample month of attendance codes: present, late, half day, absent, leave and weekend" className="grid grid-cols-7 gap-1.5">
          {codes.map((c, i) => <span key={i} className={cn("grid aspect-square place-items-center rounded-md text-[10px] font-semibold sm:text-[11px]", tone[c])}>{c}</span>)}
        </div>
      </div>
      <dl className={cn(box, "grid grid-cols-4 divide-x divide-line text-center")}>
        {[["Present", "18"], ["Late", "1"], ["Leave", "1"], ["Absent", "1"]].map(([k, v]) => (
          <div key={k} className="px-1 py-2.5"><dd className="font-display text-lg font-bold text-ink tabular-nums">{v}</dd><dt className="text-[11px] text-muted">{k}</dt></div>
        ))}
      </dl>
    </div>
  );
}

function LeavePreview() {
  const bal = [{ n: "Annual", used: 6, total: 14 }, { n: "Casual", used: 4, total: 10 }, { n: "Sick", used: 1, total: 8 }];
  return (
    <div className="space-y-3">
      <p className={cap}>Leave balances</p>
      <ul className={cn(box, "space-y-4 p-4")}>
        {bal.map((b) => (
          <li key={b.n}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]"><span className="font-medium text-ink">{b.n} leave</span><span className="tabular-nums text-muted">{b.total - b.used} of {b.total} days left</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-brand-600" style={{ width: `${((b.total - b.used) / b.total) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      <div className={cn(box, "p-4")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-ink">Annual leave request</p>
            <p className="mt-0.5 text-[12px] text-muted">Mon to Tue · 2 working days · weekend skipped</p>
          </div>
          <span className={cn(chip, ok, "shrink-0")}><Check className="h-3 w-3" aria-hidden />Approved</span>
        </div>
        <p className="mt-3 border-t border-line pt-3 text-[12px] text-muted">Approved by the reporting manager · balance updated</p>
      </div>
    </div>
  );
}

function PayrollPreview() {
  const { format } = useCurrency();
  // Sample payslip defined in USD and shown in the visitor's currency.
  const lines: [string, number, boolean][] = [["Basic salary", 2880, true], ["Housing allowance", 1200, true], ["Medical allowance", 300, true], ["Transport", 420, true], ["Income tax", 620, false], ["Statutory deductions", 180, false]];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className={cap}>Payslip, sample</p>
        <span className={cn(chip, ok)}>Approved</span>
      </div>
      <div className={box}>
        <dl className="divide-y divide-line px-4">
          {lines.map(([k, v, earn]) => (
            <div key={k} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
              <dt className="text-muted">{k}</dt>
              <dd className={cn("tabular-nums", earn ? "text-ink" : "text-red-700")}>{earn ? "" : "− "}{format(v)}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-baseline justify-between gap-3 rounded-b-lg border-t border-line bg-brand-50 px-4 py-3">
          <span className="text-[13px] font-semibold text-ink">Net pay</span>
          <span data-testid="tour-netpay" className="font-display text-xl font-bold tracking-tight text-ink tabular-nums">{format(4000)}</span>
        </div>
      </div>
    </div>
  );
}

function RecruitmentPreview() {
  const stages = [{ n: "Applied", c: 14 }, { n: "Screening", c: 6 }, { n: "Interview", c: 3 }, { n: "Offer", c: 1 }, { n: "Hired", c: 1 }];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={cap}>Opening: Sales Executive</p>
        <span className={cn(chip, info)}>Listed on careers page</span>
      </div>
      <ol className={cn(box, "grid grid-cols-5 divide-x divide-line text-center")}>
        {stages.map((s) => (
          <li key={s.n} className="px-1 py-3">
            <p className="font-display text-lg font-bold text-ink tabular-nums sm:text-xl">{s.c}</p>
            <p className="mt-0.5 truncate text-[10px] text-muted sm:text-[11px]">{s.n}</p>
          </li>
        ))}
      </ol>
      <ul className={cn(box, "divide-y divide-line")}>
        {[["Candidate A", "Interview · Thu 11:00", "Rating 4 / 5"], ["Candidate B", "Offer sent", "Joining date set"], ["Candidate C", "Screening", "Resume received"]].map(([n, a, b]) => (
          <li key={n} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <div className="min-w-0"><p className="truncate text-[13px] font-medium text-ink">{n}</p><p className="truncate text-[12px] text-muted">{a}</p></div>
            <span className={cn(chip, plain, "shrink-0")}>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PerformancePreview() {
  const goals = [{ n: "Close quarterly accounts on time", w: 40, p: 80 }, { n: "Reduce payroll corrections", w: 35, p: 55 }, { n: "Mentor one junior analyst", w: 25, p: 100 }];
  return (
    <div className="space-y-3">
      <p className={cap}>Goals, review cycle</p>
      <ul className={cn(box, "space-y-4 p-4")}>
        {goals.map((g) => (
          <li key={g.n}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]"><span className="min-w-0 truncate font-medium text-ink">{g.n}</span><span className="shrink-0 tabular-nums text-muted">{g.p}%</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-brand-600" style={{ width: `${g.p}%` }} /></div>
            <p className="mt-1.5 text-[11px] text-muted">Weight {g.w}%</p>
          </li>
        ))}
      </ul>
      <dl className={cn(box, "grid grid-cols-2 divide-x divide-line")}>
        {[["Self review", "4.0"], ["Manager review", "4.5"]].map(([k, v]) => (
          <div key={k} className="flex flex-col-reverse px-4 py-3"><dt className="text-[12px] text-muted">{k}</dt><dd className="font-display text-xl font-bold text-ink tabular-nums">{v}<span className="ml-1 font-sans text-xs font-normal text-muted">/ 5</span></dd></div>
        ))}
      </dl>
    </div>
  );
}

interface Stop { id: string; label: string; icon: LucideIcon; title: string; text: string; bullets: string[]; href: string; Preview: () => React.ReactElement }
const STOPS: Stop[] = [
  { id: "people", label: "People", icon: Users, title: "One record for every person", text: "A searchable directory from joining date to the last working day.", href: "/features#core-hr", Preview: PeoplePreview,
    bullets: ["Personal, job, bank and statutory details such as national ID and tax number", "Departments, designations, branches and an org chart of reporting lines", "Documents per employee with expiry dates", "Job history for confirmations, promotions and salary revisions"] },
  { id: "attendance", label: "Attendance", icon: Clock, title: "Attendance that follows your policy", text: "Who is on which shift, where they may check in and what counts as late.", href: "/features#attendance", Preview: AttendancePreview,
    bullets: ["Check in and out from any browser, on a phone or at a desk", "Geofence per branch with a radius in metres, or allow remote check-in", "Shifts with grace minutes, half-day and overtime thresholds", "Requests for missed punches and corrections with approval"] },
  { id: "leave", label: "Leave", icon: CalendarDays, title: "Balances that keep themselves current", text: "Accruals, carry-forward and approvals without a spreadsheet.", href: "/features#leave", Preview: LeavePreview,
    bullets: ["Annual, casual, sick, maternity, paternity and unpaid leave on day one", "Yearly quota or monthly accrual, pro-rated for new joiners", "Working days counted automatically, skipping weekends and holidays", "Approval by the reporting manager with HR as fallback"] },
  { id: "payroll", label: "Payroll", icon: Banknote, title: "Monthly payroll in your currency", text: "Attendance, leave, loans and tax come together in one run.", href: "/features#payroll", Preview: PayrollPreview,
    bullets: ["Salary structures with basic pay, allowances and deductions", "Income-tax slabs per fiscal year and statutory deductions, set per company", "Ready-made Pakistan settings: tax slabs, EOBI and provident fund", "Draft, approve and mark as paid, with a payslip for every employee"] },
  { id: "recruitment", label: "Recruitment", icon: Briefcase, title: "From open position to signed offer", text: "A pipeline your hiring managers can actually follow.", href: "/features#recruitment", Preview: RecruitmentPreview,
    bullets: ["Job openings by department, branch and employment type", "A public careers page where candidates apply with a resume", "Interview scheduling with interviewer feedback and ratings", "Convert a hired candidate into an employee record"] },
  { id: "performance", label: "Performance", icon: Target, title: "Goals and reviews people complete", text: "Lightweight goal setting with a clear review cycle.", href: "/features#performance", Preview: PerformancePreview,
    bullets: ["Individual goals with weight, due date and progress", "Self review followed by the manager review", "Competency ratings and a final rating per employee", "Achievements and improvement areas recorded for the next cycle"] },
];

/** Tabbed product tour, designed for a navy section: dark text column, light app preview. Advances on its own every six seconds and pauses while hovered or focused. */
export function ProductTour() {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const paused = hover || focus;

  const go = (i: number, focusTab = false) => {
    const n = (i + STOPS.length) % STOPS.length;
    setActive(n);
    if (focusTab) tabs.current[n]?.focus();
    // Keep the active pill visible in the horizontally scrolling tab row (never scrolls the page itself).
    const tab = tabs.current[n], list = listRef.current;
    if (tab && list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: STOPS.length - 1 };
    if (e.key in map) { e.preventDefault(); go(map[e.key], true); }
  };

  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setFocus(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false); }}>
      <div className="flex items-center justify-between gap-6">
        <div ref={listRef} role="tablist" aria-label="Product areas" onKeyDown={onKey}
          className="mk-noscroll relative -mx-5 flex gap-1 overflow-x-auto px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:rounded-full lg:border lg:border-white/10 lg:bg-white/[0.05] lg:p-1.5">
          {STOPS.map((s, i) => {
            const on = i === active;
            return (
              <button key={s.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tour-tab-${s.id}`} aria-selected={on} aria-controls={`tour-panel-${s.id}`} tabIndex={on ? 0 : -1}
                onClick={() => go(i)}
                className={cn("relative flex h-11 shrink-0 items-center gap-2 overflow-hidden rounded-full px-5 text-[14px] font-medium transition-colors duration-300",
                  on ? "bg-white text-noir-900" : "text-white/70 hover:bg-white/[0.07] hover:text-white max-lg:border max-lg:border-white/15")}>
                <s.icon className={cn("h-4 w-4 shrink-0", on ? "text-brand-600" : "text-white/50")} aria-hidden />
                <span className="whitespace-nowrap">{s.label}</span>
                {on && <span key={active} aria-hidden style={{ animationPlayState: paused ? "paused" : "running" }} onAnimationEnd={() => go(active + 1)}
                  className="mk-progress absolute inset-x-0 bottom-0 h-[3px] bg-brand-500" />}
              </button>
            );
          })}
        </div>
        <p className="hidden min-h-5 shrink-0 items-center gap-2 text-[13px] text-white/60 xl:flex" aria-live="off">
          {paused ? <><Pause className="h-3.5 w-3.5" aria-hidden />Paused while you look</> : "Moves on every six seconds"}
        </p>
      </div>

      <div className="mk-glass-dark relative mt-6 grid min-w-0 overflow-hidden rounded-3xl hover:!border-white/10 hover:!bg-white/[0.045] lg:mt-8">
        {STOPS.map((s, i) => {
          const on = i === active;
          return (
            <div key={s.id} role="tabpanel" id={`tour-panel-${s.id}`} aria-labelledby={`tour-tab-${s.id}`} aria-hidden={!on} inert={!on} tabIndex={on ? 0 : -1}
              className={cn("col-start-1 row-start-1 grid min-w-0 transition-opacity duration-300 md:grid-cols-2", on ? "opacity-100" : "pointer-events-none invisible opacity-0")}>
              <div className="flex min-w-0 flex-col p-6 sm:p-10 lg:p-12">
                <h3 className="font-display text-[26px] font-bold leading-[1.1] tracking-tight text-white sm:text-[34px]">{s.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-white/70">{s.text}</p>
                <ul className="mt-8 space-y-3.5">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-white/85">
                      <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-500/25 text-brand-200"><Check className="h-3 w-3" /></span>{b}
                    </li>
                  ))}
                </ul>
                <Link href={s.href} className="group mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-8 text-[14px] font-semibold text-brand-300 hover:text-white">
                  Everything in {s.label.toLowerCase()}<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
              <div className="flex min-w-0 flex-col justify-center p-3 pt-0 sm:p-6 sm:pt-0 md:pl-0 md:pt-6"><div className="rounded-2xl bg-canvas p-4 shadow-[0_24px_60px_-30px_rgba(8,10,32,.8)] sm:p-7"><s.Preview /></div></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
