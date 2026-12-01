"use client";
import { useEffect, useState } from "react";
import { Banknote, CalendarDays, Check, Clock, MapPin, Receipt, Users } from "lucide-react";
import { cn } from "@/lib/format";
import { Counter } from "./motion";

const two = (n: number) => String(n).padStart(2, "0");
const WEEK = [
  { d: "Mon", present: 92, late: 4 }, { d: "Tue", present: 88, late: 7 }, { d: "Wed", present: 95, late: 2 },
  { d: "Thu", present: 90, late: 5 }, { d: "Fri", present: 86, late: 6 }, { d: "Sat", present: 61, late: 3 },
];
const REQUESTS = [
  { icon: CalendarDays, title: "Annual leave", meta: "2 days · Sales team" },
  { icon: Receipt, title: "Expense claim", meta: "PKR 4,200 · Fuel" },
  { icon: Clock, title: "Missed punch", meta: "Correction · Operations" },
];

const panel = "mk-glass rounded-3xl shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)]";
const label = "text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/45";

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
    <div className={cn(panel, "p-5 sm:p-6")}>
      <div className="flex items-center justify-between gap-3">
        <p className={label}>My attendance</p>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/10 px-2.5 py-1 text-[11px] font-medium text-brand-300">
          <span className="mk-pulse h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden />Live
        </span>
      </div>
      <p className="mt-5 font-display text-[44px] font-light leading-none tracking-tight text-ivory tabular-nums" aria-hidden>
        {hm}<span className="ml-1 align-top text-lg text-gold-300/90">{now ? two(now.getSeconds()) : "--"}</span>
      </p>
      <p className="mt-2 text-[13px] text-ivory/55" suppressHydrationWarning>{date}</p>
      <p className="mt-4 flex items-center gap-2 text-[13px] text-ivory/70"><MapPin className="h-4 w-4 shrink-0 text-gold-300" aria-hidden />Head office · inside geofence</p>
      <button type="button" onClick={() => setCheckedIn((c) => (c ? null : hm))} aria-pressed={!!checkedIn}
        className={cn("mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition-colors duration-300",
          checkedIn ? "border border-ivory/20 text-ivory/90 hover:bg-ivory/5" : "mk-gold text-noir-950")}>
        {checkedIn ? "Check out" : "Check in"}
      </button>
      <p className="mt-3 min-h-[18px] text-center text-xs text-ivory/50" aria-live="polite">
        {checkedIn ? <span className="mk-fade-in inline-flex items-center gap-1.5 text-brand-300"><Check className="h-3.5 w-3.5" aria-hidden />Checked in at {checkedIn}</span> : "Shift 09:00 to 18:00 · 15 min grace"}
      </p>
    </div>
  );
}

/** Central dashboard panel: stat tiles and the attendance bars that grow in. */
function DashboardPanel() {
  return (
    <div className={cn(panel, "overflow-hidden")}>
      <div className="flex items-center gap-2 border-b border-ivory/10 px-5 py-3.5 lg:px-14">
        <span className="h-2.5 w-2.5 rounded-full bg-ivory/15" aria-hidden /><span className="h-2.5 w-2.5 rounded-full bg-ivory/15" aria-hidden /><span className="h-2.5 w-2.5 rounded-full bg-ivory/15" aria-hidden />
        <span className="ml-3 truncate rounded-full border border-ivory/10 px-3 py-1 text-[11px] text-ivory/45">Dashboard · sample workspace</span>
      </div>
      <div className="p-5 sm:p-7 lg:px-14 lg:py-9">
        <div className="grid grid-cols-3 gap-3">
          {[{ icon: Users, k: "Employees", v: 42 }, { icon: Check, k: "Present today", v: 38 }, { icon: CalendarDays, k: "On leave", v: 3 }].map((s) => (
            <div key={s.k} className="rounded-2xl border border-ivory/10 bg-ivory/[0.03] p-3 sm:p-4">
              <s.icon className="h-4 w-4 text-gold-300" aria-hidden />
              <p className="mt-3 font-display text-[26px] font-light leading-none text-ivory sm:text-[32px]"><Counter value={s.v} duration={1400} /></p>
              <p className="mt-1.5 text-[11px] leading-tight text-ivory/50 sm:text-xs">{s.k}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <p className={label}>Attendance this week</p>
            <p className="mt-1.5 text-[13px] text-ivory/60">Share of the team present, by day</p>
          </div>
          <ul className="hidden gap-4 text-[11px] text-ivory/55 sm:flex">
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-400" aria-hidden />Present</li>
            <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold-400" aria-hidden />Late</li>
          </ul>
        </div>
        <div role="img" aria-label="Sample bar chart of attendance from Monday to Saturday" className="mt-5 grid h-36 grid-cols-6 items-end gap-2.5 border-b border-ivory/10 sm:h-44 sm:gap-4">
          {WEEK.map((w, i) => (
            <div key={w.d} className="flex h-full flex-col justify-end">
              <div className="mk-bar flex flex-col justify-end overflow-hidden rounded-t-lg" style={{ height: `${w.present}%`, "--bd": `${250 + i * 90}ms` } as React.CSSProperties}>
                <div className="bg-gold-400/90" style={{ height: `${w.late * 2.2}%` }} />
                <div className="flex-1 bg-gradient-to-b from-brand-400 to-brand-700/60" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-6 gap-2.5 text-center text-[11px] text-ivory/45 sm:gap-4" aria-hidden>{WEEK.map((w) => <span key={w.d}>{w.d}</span>)}</div>
      </div>
    </div>
  );
}

function PayrollCard() {
  return (
    <div className={cn(panel, "p-5 sm:p-6")}>
      <div className="flex items-center justify-between gap-3">
        <p className={label}>Payroll · sample month</p>
        <Banknote className="h-4 w-4 text-gold-300" aria-hidden />
      </div>
      <p className="mt-4 text-xs text-ivory/50">Net pay, 42 employees</p>
      <p className="mt-1 font-display text-[30px] font-light leading-none tracking-tight text-ivory sm:text-[34px]">
        <span className="mr-1.5 align-middle text-xs font-sans font-medium tracking-widest text-gold-300">PKR</span><Counter value={5112060} duration={2200} />
      </p>
      <dl className="mt-5 space-y-2.5 border-t border-ivory/10 pt-4 text-[13px]">
        {[["Gross salary", "5,640,000"], ["Income tax", "512,400"], ["EOBI", "15,540"]].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3"><dt className="text-ivory/55">{k}</dt><dd className="tabular-nums text-ivory/85">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 px-2.5 py-1 text-[11px] font-medium text-gold-200">Draft ready for review</p>
    </div>
  );
}

/** Approval queue: requests flip to "Approved" on their own, or when the visitor presses Approve. */
function ApprovalsCard() {
  const [done, setDone] = useState<boolean[]>([false, false, false]);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = done.indexOf(false);
    const t = window.setTimeout(() => setDone((d) => (next === -1 ? [false, false, false] : d.map((v, i) => v || i === next))), next === -1 ? 4200 : 2800);
    return () => window.clearTimeout(t);
  }, [done, touched]);
  const pending = done.filter((d) => !d).length;
  return (
    <div className={cn(panel, "p-5 sm:p-6")}>
      <div className="flex items-center justify-between gap-3">
        <p className={label}>Approvals</p>
        <span className="rounded-full border border-ivory/15 px-2.5 py-1 text-[11px] tabular-nums text-ivory/60" aria-live="polite">{pending} pending</span>
      </div>
      <ul className="mt-4 space-y-2.5">
        {REQUESTS.map((r, i) => (
          <li key={r.title} className="flex items-center gap-3 rounded-2xl border border-ivory/10 bg-ivory/[0.03] p-2.5 pl-3">
            <r.icon className="h-4 w-4 shrink-0 text-gold-300" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ivory/90">{r.title}</p>
              <p className="truncate text-[11px] text-ivory/50">{r.meta}</p>
            </div>
            {done[i] ? (
              <span className="mk-pop inline-flex h-11 shrink-0 items-center gap-1 rounded-full bg-brand-500/15 px-3 text-[11px] font-semibold text-brand-300"><Check className="h-3.5 w-3.5" aria-hidden />Approved</span>
            ) : (
              <button type="button" onClick={() => { setTouched(true); setDone((d) => d.map((v, j) => v || j === i)); }}
                className="inline-flex h-11 shrink-0 items-center rounded-full border border-gold-400/40 px-3.5 text-[12px] font-semibold text-gold-200 transition-colors hover:bg-gold-400/10">
                Approve<span className="sr-only"> {r.title}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      {touched && pending === 0 && (
        <button type="button" onClick={() => setDone([false, false, false])} className="mt-3 min-h-11 w-full text-center text-[11px] text-ivory/45 underline-offset-4 hover:text-ivory/70 hover:underline">Reset the demo</button>
      )}
    </div>
  );
}

/** Layered product illustration for the hero. Everything shown is sample data. */
export function HeroComposition() {
  return (
    <div className="relative">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[min(64rem,100%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.38),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute right-[6%] top-0 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(212,182,118,.16),transparent)]" />
      <div className="relative grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,1fr)] lg:items-center lg:gap-0">
        <div data-reveal style={{ "--d": "250ms" } as React.CSSProperties} className="lg:z-10 lg:-mr-7 lg:mt-24">
          <div className="mk-float"><ClockCard /></div>
        </div>
        <div data-reveal style={{ "--d": "100ms" } as React.CSSProperties} className="order-first md:col-span-2 lg:order-none lg:col-span-1">
          <DashboardPanel />
        </div>
        <div className="grid gap-4 sm:gap-5 lg:z-10 lg:-ml-7 lg:-mt-10">
          <div data-reveal style={{ "--d": "350ms" } as React.CSSProperties}><div className="mk-float-slow"><PayrollCard /></div></div>
          <div data-reveal style={{ "--d": "450ms" } as React.CSSProperties} className="lg:ml-5 lg:-mr-3"><ApprovalsCard /></div>
        </div>
      </div>
      <p className="relative mt-6 text-center text-[11px] uppercase tracking-[0.24em] text-ivory/35">Product illustration with sample data</p>
    </div>
  );
}
