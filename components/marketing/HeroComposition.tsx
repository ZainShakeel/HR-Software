"use client";
import { useEffect, useState } from "react";
import { Banknote, BarChart3, Briefcase, CalendarDays, Check, Clock, LayoutDashboard, MapPin, Receipt, Target, Users } from "lucide-react";
import { cn } from "@/lib/format";

const two = (n: number) => String(n).padStart(2, "0");
const WEEK = [
  { d: "Mon", present: 92, late: 4 }, { d: "Tue", present: 88, late: 7 }, { d: "Wed", present: 95, late: 2 },
  { d: "Thu", present: 90, late: 5 }, { d: "Fri", present: 86, late: 6 }, { d: "Sat", present: 61, late: 3 },
];
const REQUESTS = [
  { icon: CalendarDays, title: "Annual leave", who: "Bilal R.", meta: "2 days · Sales" },
  { icon: Receipt, title: "Expense claim", who: "Sana M.", meta: "PKR 4,200 · Fuel" },
  { icon: Clock, title: "Missed punch", who: "Usman F.", meta: "Correction · Operations" },
];
const SIDEBAR = [
  { icon: LayoutDashboard, label: "Dashboard", on: true }, { icon: Users, label: "Employees" }, { icon: Clock, label: "Attendance" }, { icon: CalendarDays, label: "Leave" },
  { icon: Banknote, label: "Payroll" }, { icon: Briefcase, label: "Recruitment" }, { icon: Target, label: "Performance" }, { icon: BarChart3, label: "Reports" },
];

const panel = "rounded-lg border border-line bg-white";
const heading = "text-[13px] font-semibold text-ink";
const sub = "text-[12px] text-muted";

/** Live clock with a working check-in / check-out toggle. */
function ClockCard() {
  const [now, setNow] = useState<Date | null>(null);
  const [checkedIn, setCheckedIn] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const t = window.setInterval(tick, 1000);
    return () => { window.clearTimeout(first); window.clearInterval(t); };
  }, []);
  const hm = now ? `${two(now.getHours())}:${two(now.getMinutes())}` : "--:--";
  const date = now ? now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Today";
  return (
    <div className={cn(panel, "p-4")}>
      <p className={heading}>My attendance</p>
      <p className="mt-3 font-display text-[34px] font-bold leading-none tracking-tight text-ink tabular-nums" aria-hidden>
        {hm}<span className="ml-1 text-base font-semibold text-muted">{now ? two(now.getSeconds()) : "--"}</span>
      </p>
      <p className={cn(sub, "mt-1.5")} suppressHydrationWarning>{date}</p>
      <p className="mt-3 flex items-center gap-1.5 text-[12px] text-muted"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />Head office · inside geofence</p>
      <button type="button" onClick={() => setCheckedIn((c) => (c ? null : hm))} aria-pressed={!!checkedIn}
        className={cn("mt-4 flex h-11 w-full items-center justify-center rounded-lg text-[14px] font-semibold transition-colors",
          checkedIn ? "border border-line bg-white text-ink hover:bg-canvas" : "bg-brand-600 text-white hover:bg-brand-700")}>
        {checkedIn ? "Check out" : "Check in"}
      </button>
      <p className="mt-2.5 min-h-[18px] text-[12px] text-muted" aria-live="polite">
        {checkedIn ? <span className="mk-fade-in inline-flex items-center gap-1.5 font-medium text-emerald-700"><Check className="h-3.5 w-3.5" aria-hidden />Checked in at {checkedIn}</span> : "Shift 09:00 to 18:00 · 15 min grace"}
      </p>
    </div>
  );
}

function AttendanceChart() {
  return (
    <div className={cn(panel, "p-4")}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={heading}>Attendance this week</p>
          <p className={cn(sub, "mt-0.5")}>Share of the team present, by day</p>
        </div>
        <ul className="flex shrink-0 gap-3 whitespace-nowrap text-[11px] text-muted">
          <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand-600" aria-hidden />On time</li>
          <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-amber-400" aria-hidden />Late</li>
        </ul>
      </div>
      <div role="img" aria-label="Sample bar chart of attendance from Monday to Saturday" className="mt-4 grid h-36 grid-cols-6 items-end gap-3 border-b border-line sm:h-40 sm:gap-5">
        {WEEK.map((w) => (
          <div key={w.d} className="flex h-full flex-col justify-end">
            <p className="mb-1 text-center text-[11px] font-medium text-ink tabular-nums">{w.present}%</p>
            <div className="mx-auto flex w-full max-w-12 flex-col overflow-hidden rounded-t-[3px]" style={{ height: `${w.present * 0.8}%` }}>
              <div className="bg-amber-400" style={{ height: `${w.late * 2.2}%` }} />
              <div className="flex-1 bg-brand-600" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1.5 grid grid-cols-6 gap-3 text-center text-[11px] text-muted sm:gap-5" aria-hidden>{WEEK.map((w) => <span key={w.d}>{w.d}</span>)}</div>
    </div>
  );
}

function PayrollCard() {
  return (
    <div className={cn(panel, "p-4")}>
      <div className="flex items-center justify-between gap-3">
        <p className={heading}>Payroll</p>
        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">Draft</span>
      </div>
      <p className={cn(sub, "mt-3")}>Net pay, 42 employees</p>
      <p className="mt-1 font-display text-[22px] font-bold leading-none tracking-tight text-ink tabular-nums"><span className="mr-1 text-[11px] font-semibold text-muted">PKR</span>5,112,060</p>
      <dl className="mt-4 space-y-2 border-t border-line pt-3 text-[12px]">
        {[["Gross salary", "5,640,000"], ["Income tax", "512,400"], ["EOBI", "15,540"]].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3"><dt className="text-muted">{k}</dt><dd className="tabular-nums text-ink">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}

/** Approval queue: each request is approved when the visitor presses Approve. */
function ApprovalsCard({ done, onApprove, onReset }: { done: boolean[]; onApprove: (i: number) => void; onReset: () => void }) {
  const pending = done.filter((d) => !d).length;
  return (
    <div className={panel}>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className={heading}>Approvals</p>
        <span className={cn(sub, "tabular-nums")} aria-live="polite">{pending} pending</span>
      </div>
      <ul className="divide-y divide-line border-t border-line">
        {REQUESTS.map((r, i) => (
          <li key={r.title} className="flex items-center gap-3 px-4 py-2">
            <r.icon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink">{r.title} <span className="font-normal text-muted">· {r.who}</span></p>
              <p className="truncate text-[12px] text-muted">{r.meta}</p>
            </div>
            {done[i] ? (
              <span className="mk-fade-in inline-flex h-11 shrink-0 items-center gap-1 text-[12px] font-medium text-emerald-700"><Check className="h-3.5 w-3.5" aria-hidden />Approved</span>
            ) : (
              <button type="button" onClick={() => onApprove(i)} className="my-1 inline-flex h-9 shrink-0 items-center rounded-md border border-line bg-white px-3 text-[12px] font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50">
                Approve<span className="sr-only"> {r.title}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      {pending === 0 && (
        <button type="button" onClick={onReset} className="min-h-11 w-full border-t border-line text-center text-[12px] font-medium text-brand-700 hover:bg-canvas">Reset the demo</button>
      )}
    </div>
  );
}

/** The hero product panel: a dashboard laid out like the real app. Everything shown is sample data. */
export function HeroComposition() {
  const [done, setDone] = useState<boolean[]>([false, false, false]);
  const pending = done.filter((d) => !d).length;
  const stats = [{ k: "Employees", v: "42" }, { k: "Present today", v: "38" }, { k: "On leave", v: "3" }, { k: "Pending approvals", v: String(pending) }];
  return (
    <figure>
      <div className="overflow-hidden rounded-xl border border-line bg-canvas shadow-[0_1px_2px_rgba(21,26,51,.04),0_16px_40px_-24px_rgba(21,26,51,.25)]">
        <div className="flex h-10 items-center gap-1.5 border-b border-line bg-white px-4" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="ml-3 truncate rounded-md bg-canvas px-3 py-1 text-[11px] text-muted">nexhr.app/dashboard</span>
        </div>
        <div className="grid lg:grid-cols-[196px_minmax(0,1fr)]">
          <div className="hidden border-r border-line bg-white p-3 lg:block" aria-hidden>
            <div className="flex items-center gap-2 px-2 py-1.5">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[10px] font-bold text-white">SC</span>
              <span className="truncate text-[13px] font-semibold text-ink">Sample Co.</span>
            </div>
            <ul className="mt-3 space-y-0.5">
              {SIDEBAR.map((s) => (
                <li key={s.label} className={cn("flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px]", s.on ? "bg-brand-50 font-semibold text-brand-700" : "text-muted")}>
                  <s.icon className="h-4 w-4 shrink-0" />{s.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 p-3 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-display text-[16px] font-bold tracking-tight text-ink">Dashboard</p>
              <span className="rounded-md border border-line bg-white px-2 py-0.5 text-[11px] font-medium text-muted">Sample data</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.k} className={cn(panel, "flex flex-col-reverse px-4 py-3")}>
                  <dt className="mt-1 text-[12px] text-muted">{s.k}</dt>
                  <dd className="font-display text-[24px] font-bold leading-none tracking-tight text-ink tabular-nums">{s.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              <div className="grid min-w-0 content-start gap-3 lg:col-span-2">
                <AttendanceChart />
                <ApprovalsCard done={done} onApprove={(i) => setDone((d) => d.map((v, j) => v || j === i))} onReset={() => setDone([false, false, false])} />
              </div>
              <div className="grid min-w-0 content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <ClockCard />
                <PayrollCard />
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-[13px] text-muted">The dashboard with sample data. The check-in button and the approvals work, try them.</figcaption>
    </figure>
  );
}
