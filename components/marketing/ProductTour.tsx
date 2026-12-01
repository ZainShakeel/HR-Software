"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Banknote, Briefcase, CalendarDays, Check, Clock, MapPin, Pause, Target, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/format";

const chip = "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium";
const cap = "text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/45";
const box = "rounded-2xl border border-ivory/10 bg-ivory/[0.035]";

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
        <span className={cn(chip, "whitespace-nowrap border-ivory/15 text-ivory/60")}>42 people · 6 teams</span>
      </div>
      <ul className={cn(box, "divide-y divide-ivory/10")}>
        {rows.map((r) => (
          <li key={r.i} className="flex items-center gap-3 px-3.5 py-3">
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold-400/40 bg-noir-800 text-[11px] font-semibold text-gold-200">{r.i}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ivory/90">{r.n}</p>
              <p className="truncate text-[11px] text-ivory/50">{r.r} · {r.d}</p>
            </div>
            <span className={cn(chip, r.s === "Active" ? "border-brand-400/30 bg-brand-500/10 text-brand-300" : "border-gold-400/30 bg-gold-400/10 text-gold-200")}>{r.s}</span>
          </li>
        ))}
      </ul>
      <div className={cn(box, "flex flex-wrap items-center gap-x-5 gap-y-2 px-3.5 py-3 text-[11px] text-ivory/55")}>
        <span>CNIC on file</span><span>NTN</span><span>EOBI number</span><span>Bank details</span><span>Reports to: Finance Manager</span>
      </div>
    </div>
  );
}

function AttendancePreview() {
  const codes = "P P P L P W W P P HD P P W W P P P P LV W W P A P P P W W".split(" ");
  const tone: Record<string, string> = {
    P: "border-brand-400/25 bg-brand-500/15 text-brand-300", L: "border-gold-400/30 bg-gold-400/15 text-gold-200", HD: "border-gold-400/30 bg-gold-400/15 text-gold-200",
    A: "border-red-400/30 bg-red-400/10 text-red-300", LV: "border-sky-300/25 bg-sky-300/10 text-sky-200", W: "border-ivory/10 bg-transparent text-ivory/30",
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={cap}>Month view · one employee</p>
        <span className={cn(chip, "border-ivory/15 text-ivory/60")}><MapPin className="h-3 w-3 text-gold-300" aria-hidden />Geofence 150 m</span>
      </div>
      <div className={cn(box, "p-3.5")}>
        <div role="img" aria-label="Sample month of attendance codes: present, late, half day, absent, leave and weekend" className="grid grid-cols-7 gap-1.5">
          {codes.map((c, i) => <span key={i} className={cn("grid aspect-square place-items-center rounded-lg border text-[10px] font-semibold sm:text-[11px]", tone[c])}>{c}</span>)}
        </div>
      </div>
      <dl className="grid grid-cols-4 gap-2 text-center">
        {[["Present", "18"], ["Late", "1"], ["Leave", "1"], ["Absent", "1"]].map(([k, v]) => (
          <div key={k} className={cn(box, "px-1 py-2.5")}><dd className="font-display text-xl font-light text-ivory">{v}</dd><dt className="mt-0.5 text-[10px] uppercase tracking-wider text-ivory/45">{k}</dt></div>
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
            <div className="flex items-baseline justify-between gap-3 text-[13px]"><span className="text-ivory/85">{b.n} leave</span><span className="tabular-nums text-ivory/55">{b.total - b.used} of {b.total} days left</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/10"><div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300" style={{ width: `${((b.total - b.used) / b.total) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      <div className={cn(box, "p-4")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-ivory/90">Annual leave request</p>
            <p className="mt-0.5 text-[11px] text-ivory/50">Mon to Tue · 2 working days · weekend skipped</p>
          </div>
          <span className={cn(chip, "shrink-0 border-brand-400/30 bg-brand-500/10 text-brand-300")}><Check className="h-3 w-3" aria-hidden />Approved</span>
        </div>
        <p className="mt-3 border-t border-ivory/10 pt-3 text-[11px] text-ivory/50">Approved by the reporting manager · balance updated</p>
      </div>
    </div>
  );
}

function PayrollPreview() {
  const lines: [string, string, boolean][] = [["Basic salary", "90,000", true], ["House rent allowance", "40,500", true], ["Medical allowance", "9,000", true], ["Conveyance", "10,500", true], ["Income tax", "6,000", false], ["EOBI (employee share)", "370", false]];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className={cap}>Payslip · sample</p>
        <span className={cn(chip, "border-gold-400/30 bg-gold-400/10 text-gold-200")}>Approved</span>
      </div>
      <dl className={cn(box, "divide-y divide-ivory/10 px-4")}>
        {lines.map(([k, v, earn]) => (
          <div key={k} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
            <dt className="text-ivory/65">{k}</dt>
            <dd className={cn("tabular-nums", earn ? "text-ivory/90" : "text-red-300/90")}>{earn ? "" : "− "}{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-end justify-between gap-3 rounded-2xl border border-gold-400/30 bg-gold-400/[0.07] px-4 py-3.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-200">Net pay</span>
        <span className="font-display text-2xl font-light text-ivory tabular-nums"><span className="mr-1.5 font-sans text-[11px] font-medium tracking-widest text-gold-300">PKR</span>143,630</span>
      </div>
    </div>
  );
}

function RecruitmentPreview() {
  const stages = [{ n: "Applied", c: 14 }, { n: "Screening", c: 6 }, { n: "Interview", c: 3 }, { n: "Offer", c: 1 }, { n: "Hired", c: 1 }];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={cap}>Opening · Sales Executive</p>
        <span className={cn(chip, "border-brand-400/30 bg-brand-500/10 text-brand-300")}>Listed on careers page</span>
      </div>
      <ol className="grid grid-cols-5 gap-1.5">
        {stages.map((s, i) => (
          <li key={s.n} className={cn(box, "px-1 py-3 text-center", i === 4 && "border-gold-400/40 bg-gold-400/[0.08]")}>
            <p className="font-display text-xl font-light text-ivory sm:text-2xl">{s.c}</p>
            <p className="mt-1 truncate text-[9px] uppercase tracking-wider text-ivory/45 sm:text-[10px]">{s.n}</p>
          </li>
        ))}
      </ol>
      <ul className={cn(box, "divide-y divide-ivory/10")}>
        {[["Candidate A", "Interview · Thu 11:00", "Rating 4 / 5"], ["Candidate B", "Offer sent", "Joining date set"], ["Candidate C", "Screening", "Resume received"]].map(([n, a, b]) => (
          <li key={n} className="flex items-center justify-between gap-3 px-3.5 py-3">
            <div className="min-w-0"><p className="truncate text-[13px] font-medium text-ivory/90">{n}</p><p className="truncate text-[11px] text-ivory/50">{a}</p></div>
            <span className="shrink-0 text-[11px] text-ivory/50">{b}</span>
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
      <p className={cap}>Goals · review cycle</p>
      <ul className={cn(box, "space-y-4 p-4")}>
        {goals.map((g) => (
          <li key={g.n}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]"><span className="min-w-0 truncate text-ivory/85">{g.n}</span><span className="shrink-0 tabular-nums text-ivory/55">{g.p}%</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/10"><div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-300" style={{ width: `${g.p}%` }} /></div>
            <p className="mt-1.5 text-[10px] uppercase tracking-wider text-ivory/40">Weight {g.w}%</p>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-2">
        {[["Self review", "4.0"], ["Manager review", "4.5"]].map(([k, v]) => (
          <div key={k} className={cn(box, "px-4 py-3")}><p className="text-[11px] text-ivory/50">{k}</p><p className="mt-1 font-display text-2xl font-light text-ivory">{v}<span className="ml-1 font-sans text-xs text-ivory/40">/ 5</span></p></div>
        ))}
      </div>
    </div>
  );
}

interface Stop { id: string; label: string; icon: LucideIcon; title: string; text: string; bullets: string[]; href: string; Preview: () => React.ReactElement }
const STOPS: Stop[] = [
  { id: "people", label: "People", icon: Users, title: "One record for every person", text: "A searchable directory from joining date to the last working day.", href: "/features#core-hr", Preview: PeoplePreview,
    bullets: ["Personal, job, bank and statutory details including CNIC, NTN and EOBI number", "Departments, designations, branches and an org chart of reporting lines", "Documents per employee with expiry dates", "Job history for confirmations, promotions and salary revisions"] },
  { id: "attendance", label: "Attendance", icon: Clock, title: "Attendance that follows your policy", text: "Who is on which shift, where they may check in and what counts as late.", href: "/features#attendance", Preview: AttendancePreview,
    bullets: ["Check in and out from any browser, on a phone or at a desk", "Geofence per branch with a radius in metres, or allow remote check-in", "Shifts with grace minutes, half-day and overtime thresholds", "Requests for missed punches and corrections with approval"] },
  { id: "leave", label: "Leave", icon: CalendarDays, title: "Balances that keep themselves current", text: "Accruals, carry-forward and approvals without a spreadsheet.", href: "/features#leave", Preview: LeavePreview,
    bullets: ["Annual, casual, sick, maternity, paternity and unpaid leave on day one", "Yearly quota or monthly accrual, pro-rated for new joiners", "Working days counted automatically, skipping weekends and holidays", "Approval by the reporting manager with HR as fallback"] },
  { id: "payroll", label: "Payroll", icon: Banknote, title: "Monthly payroll built for Pakistan", text: "Attendance, leave, loans and tax come together in one run.", href: "/features#payroll", Preview: PayrollPreview,
    bullets: ["Salary structures with basic pay, allowances and deductions", "Salaried income-tax slabs per fiscal year, editable in settings", "EOBI contributions and optional provident fund", "Draft, approve and mark as paid, with a payslip for every employee"] },
  { id: "recruitment", label: "Recruitment", icon: Briefcase, title: "From open position to signed offer", text: "A pipeline your hiring managers can actually follow.", href: "/features#recruitment", Preview: RecruitmentPreview,
    bullets: ["Job openings by department, branch and employment type", "A public careers page where candidates apply with a resume", "Interview scheduling with interviewer feedback and ratings", "Convert a hired candidate into an employee record"] },
  { id: "performance", label: "Performance", icon: Target, title: "Goals and reviews people complete", text: "Lightweight goal setting with a clear review cycle.", href: "/features#performance", Preview: PerformancePreview,
    bullets: ["Individual goals with weight, due date and progress", "Self review followed by the manager review", "Competency ratings and a final rating per employee", "Achievements and improvement areas recorded for the next cycle"] },
];

/** Tabbed product tour. Advances on its own every six seconds and pauses while hovered or focused. */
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
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setFocus(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(false); }}
      className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-10">
      <div className="min-w-0">
        <div ref={listRef} role="tablist" aria-label="Product areas" onKeyDown={onKey}
          className="mk-noscroll relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-noir-900/10 lg:px-0 lg:pb-0">
          {STOPS.map((s, i) => {
            const on = i === active;
            return (
              <button key={s.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tour-tab-${s.id}`} aria-selected={on} aria-controls={`tour-panel-${s.id}`} tabIndex={on ? 0 : -1}
                onClick={() => go(i)}
                className={cn("group relative flex min-h-12 shrink-0 items-center gap-3 overflow-hidden rounded-full border px-5 text-left transition-colors duration-300 lg:min-h-[76px] lg:rounded-none lg:border-0 lg:border-b lg:border-noir-900/10 lg:px-2",
                  on ? "border-noir-900 bg-noir-900 text-ivory lg:bg-transparent lg:text-noir-900" : "border-noir-900/15 text-noir-900/65 hover:text-noir-900")}>
                <span aria-hidden className={cn("hidden w-8 text-xs tabular-nums tracking-widest lg:block", on ? "text-[#86672c]" : "text-noir-900/35")}>0{i + 1}</span>
                <s.icon className={cn("h-4 w-4 shrink-0 lg:hidden", on ? "text-gold-300" : "text-noir-900/45")} aria-hidden />
                <span className="min-w-0 lg:flex-1">
                  <span className={cn("block whitespace-nowrap text-[15px] font-medium lg:font-display lg:text-[26px] lg:font-light lg:tracking-tight", on && "lg:italic")}>{s.label}</span>
                </span>
                <s.icon className={cn("hidden h-5 w-5 shrink-0 transition-colors lg:block", on ? "text-[#86672c]" : "text-noir-900/30 group-hover:text-noir-900/60")} aria-hidden />
                {on && <span key={active} aria-hidden style={{ animationPlayState: paused ? "paused" : "running" }} onAnimationEnd={() => go(active + 1)}
                  className="mk-progress absolute inset-x-0 bottom-0 h-0.5 bg-gold-400 lg:h-px lg:bg-[#86672c]" />}
              </button>
            );
          })}
        </div>
        <p className="mt-4 hidden min-h-5 items-center gap-2 text-xs text-noir-900/50 lg:flex" aria-live="off">
          {paused ? <><Pause className="h-3.5 w-3.5" aria-hidden />Paused while you look</> : "Advances every six seconds · use the arrow keys to move"}
        </p>
      </div>

      <div className="relative grid min-w-0 overflow-hidden rounded-[28px] bg-noir-950 shadow-[0_40px_90px_-40px_rgba(4,16,12,.75)] ring-1 ring-noir-900/10">
        <div aria-hidden className="mk-grid pointer-events-none absolute inset-0" />
        <div aria-hidden className="pointer-events-none absolute right-[-8rem] top-[-10rem] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.35),transparent)]" />
        {STOPS.map((s, i) => {
          const on = i === active;
          return (
            <div key={s.id} role="tabpanel" id={`tour-panel-${s.id}`} aria-labelledby={`tour-tab-${s.id}`} aria-hidden={!on} inert={!on} tabIndex={on ? 0 : -1}
              className={cn("relative col-start-1 row-start-1 grid min-w-0 gap-8 p-5 transition-[opacity,transform] duration-500 sm:p-8 md:grid-cols-2 md:gap-10 lg:p-10", on ? "opacity-100" : "pointer-events-none invisible translate-y-2 opacity-0")}>
              <div className="flex min-w-0 flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-300">{s.label}</p>
                <h3 className="mt-4 font-display text-[28px] font-light leading-[1.1] tracking-tight text-ivory/90 sm:text-[34px]">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ivory/60">{s.text}</p>
                <ul className="mt-6 space-y-3.5">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[14px] leading-relaxed text-ivory/75">
                      <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-gold-400/40 text-gold-300"><Check className="h-3 w-3" /></span>{b}
                    </li>
                  ))}
                </ul>
                <Link href={s.href} className="group mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-6 text-[14px] font-medium text-gold-300 hover:text-gold-200">
                  Everything in {s.label.toLowerCase()}<ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
              <div className="min-w-0 self-center"><s.Preview /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
