"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, Banknote, Briefcase, CalendarDays, Check, Clock, Pause, Target, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/format";


interface Stop { id: string; label: string; icon: LucideIcon; title: string; text: string; bullets: string[]; href: string; src: string; alt: string }
const STOPS: Stop[] = [
  { id: "people", label: "People", icon: Users, title: "One record for every person", text: "A searchable directory from joining date to the last working day.", href: "/features#core-hr", src: "/screens/tour-people.webp", alt: "The employee directory in NexHR with headcount cards, filters and a list of employees with department, designation, branch and manager",
    bullets: ["Personal, job, bank and statutory details such as national ID and tax number", "Departments, designations, branches and an org chart of reporting lines", "Documents per employee with expiry dates", "Job history for confirmations, promotions and salary revisions"] },
  { id: "attendance", label: "Attendance", icon: Clock, title: "Attendance that follows your policy", text: "Who is on which shift, where they may check in and what counts as late.", href: "/features#attendance", src: "/screens/tour-attendance.webp", alt: "The monthly attendance sheet in NexHR with one coloured cell per employee and day",
    bullets: ["Check in and out from any browser, on a phone or at a desk", "Geofence per branch with a radius you set, or allow remote check-in", "Shifts with grace minutes, half-day and overtime thresholds", "Requests for missed punches and corrections with approval"] },
  { id: "leave", label: "Leave", icon: CalendarDays, title: "Balances that keep themselves current", text: "Accruals, carry-forward and approvals without a spreadsheet.", href: "/features#leave", src: "/screens/tour-leave.webp", alt: "Pending leave approvals in NexHR with the leave type, dates, reason and remaining balance for each request",
    bullets: ["Annual, casual, sick, maternity, paternity and unpaid leave on day one", "Yearly quota or monthly accrual, pro-rated for new joiners", "Working days counted automatically, skipping weekends and holidays", "Approval by the reporting manager with HR as fallback"] },
  { id: "payroll", label: "Payroll", icon: Banknote, title: "Monthly payroll in your currency", text: "Attendance, leave, loans and tax come together in one run.", href: "/features#payroll", src: "/screens/tour-payroll.webp", alt: "A payroll run in NexHR listing every employee with earnings, deductions and net pay",
    bullets: ["Salary structures with basic pay, allowances and deductions", "Income-tax slabs per fiscal year, set per company", "Statutory deductions such as social security and pension funds", "Draft, approve and mark as paid, with a payslip for every employee"] },
  { id: "recruitment", label: "Recruitment", icon: Briefcase, title: "From open position to signed offer", text: "A pipeline your hiring managers can actually follow.", href: "/features#recruitment", src: "/screens/tour-recruitment.webp", alt: "Job openings in NexHR with the number of candidates at each stage of the hiring pipeline",
    bullets: ["Job openings by department, branch and employment type", "A public careers page where candidates apply with a resume", "Interview scheduling with interviewer feedback and ratings", "Convert a hired candidate into an employee record"] },
  { id: "performance", label: "Performance", icon: Target, title: "Goals and reviews people complete", text: "Lightweight goal setting with a clear review cycle.", href: "/features#performance", src: "/screens/tour-performance.webp", alt: "Team goals in NexHR with a progress bar for each goal and an overall score per employee",
    bullets: ["Individual goals with weight, due date and progress", "Self review followed by the manager review", "Competency ratings and a final rating per employee", "Achievements and improvement areas recorded for the next cycle"] },
];

/** Tabbed product tour, designed for a navy section: dark text column and a real screenshot of that area (demo company, sample data). Advances on its own every six seconds and pauses while hovered or focused. */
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
                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-8">
                  <Link href="/register" className="group/t inline-flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-500">Start free trial<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/t:translate-x-1" aria-hidden /></Link>
                  <Link href={s.href} className="group inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-brand-300 hover:text-white">
                    Everything in {s.label.toLowerCase()}<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </div>
              </div>
              <div className="flex min-w-0 flex-col justify-center p-3 pt-0 sm:p-6 sm:pt-0 md:pl-0 md:pt-6">
                {/* A real screen from the product (demo company, sample data) */}
                <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-[0_24px_60px_-30px_rgba(8,10,32,.8)]">
                  <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-3.5 py-2" aria-hidden>
                    <span className="h-2 w-2 rounded-full bg-[#FF5F57]" /><span className="h-2 w-2 rounded-full bg-[#FEBC2E]" /><span className="h-2 w-2 rounded-full bg-[#28C840]" />
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.src} alt={s.alt} width={1100} height={871} loading="lazy" decoding="async" className="block h-auto w-full" />
                </figure>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
