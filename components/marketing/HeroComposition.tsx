"use client";
import { useEffect, useState } from "react";
import { Banknote, CalendarDays, Check, Clock, LayoutDashboard, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/format";
import { formatCurrency } from "@/lib/currency";
import { useCurrency } from "./currency";
import { Counter } from "./motion";

/** Sample monthly net pay for 42 employees, in USD. */
const NET_PAY_USD = 126_400;

const two = (n: number) => String(n).padStart(2, "0");
const WEEK = [
  { d: "Mon", present: 92, late: 4 }, { d: "Tue", present: 88, late: 7 }, { d: "Wed", present: 95, late: 2 },
  { d: "Thu", present: 90, late: 5 }, { d: "Fri", present: 86, late: 6 }, { d: "Sat", present: 61, late: 3 },
];
const SIDEBAR = [
  { icon: LayoutDashboard, label: "Dashboard", on: true }, { icon: Users, label: "Employees" }, { icon: Clock, label: "Attendance" },
  { icon: CalendarDays, label: "Leave" }, { icon: Banknote, label: "Payroll" },
];
const STATS = [{ k: "Employees", v: "42" }, { k: "Present today", v: "38" }, { k: "On leave", v: "3" }, { k: "Late", v: "2" }];

const panel = "rounded-xl border border-line/80 bg-white";
/** Small accent card that floats beside the window on wide screens. */
const accent = "rounded-2xl border border-white/80 bg-white/95 shadow-[0_18px_40px_-18px_rgba(8,10,32,.45)] backdrop-blur";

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
    <div className={cn(panel, "flex flex-col p-5")}>
      <p className="text-[13px] font-semibold text-ink">My attendance</p>
      <p className="mt-5 font-display text-[40px] font-light leading-none tracking-[-0.03em] text-ink tabular-nums" aria-hidden>
        {hm}<span className="ml-1.5 text-base font-medium tracking-normal text-muted">{now ? two(now.getSeconds()) : "--"}</span>
      </p>
      <p className="mt-2 text-[13px] text-muted" suppressHydrationWarning>{date}</p>
      <p className="mt-4 flex items-center gap-1.5 text-[13px] text-muted"><MapPin className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />Head office</p>
      <button type="button" onClick={() => setCheckedIn((c) => (c ? null : hm))} aria-pressed={!!checkedIn}
        className={cn("mt-auto flex h-11 w-full items-center justify-center rounded-lg text-[14px] font-semibold transition-colors",
          checkedIn ? "border border-line bg-white text-ink hover:bg-canvas" : "bg-brand-600 text-white hover:bg-brand-700")}>
        {checkedIn ? "Check out" : "Check in"}
      </button>
      <p className="mt-3 min-h-[18px] text-[12px] text-muted" aria-live="polite">
        {checkedIn ? <span className="mk-fade-in inline-flex items-center gap-1.5 font-medium text-brand-700"><Check className="h-3.5 w-3.5" aria-hidden />Checked in at {checkedIn}</span> : "Shift 09:00 to 18:00"}
      </p>
    </div>
  );
}

function AttendanceChart() {
  return (
    <div className={cn(panel, "p-5")}>
      <div className="flex items-start justify-between gap-4">
        <p className="text-[13px] font-semibold text-ink">Attendance this week</p>
        <ul className="flex shrink-0 gap-4 whitespace-nowrap text-[12px] text-muted">
          <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-600" aria-hidden />On time</li>
          <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-brand-200" aria-hidden />Late</li>
        </ul>
      </div>
      <div role="img" aria-label="Sample bar chart of attendance from Monday to Saturday" className="mt-6 grid h-40 grid-cols-6 items-end gap-4 sm:h-48 sm:gap-7">
        {WEEK.map((w) => (
          <div key={w.d} className="flex h-full flex-col justify-end">
            <div className="mx-auto flex w-full max-w-10 flex-col overflow-hidden rounded-md" style={{ height: `${w.present}%` }}>
              <div className="bg-brand-200" style={{ height: `${w.late * 2.2}%` }} />
              <div className="flex-1 bg-brand-600" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-6 gap-4 text-center text-[12px] text-muted sm:gap-7" aria-hidden>{WEEK.map((w) => <span key={w.d}>{w.d}</span>)}</div>
    </div>
  );
}

/** The hero showcase: one app window laid out like the real dashboard, with two small accent cards on wide screens. Sample data. */
export function HeroComposition() {
  const { code, convert } = useCurrency();
  return (
    <figure className="relative mx-auto max-w-[960px] lg:mx-12 xl:mx-auto">
      <div aria-hidden className="absolute inset-x-[12%] -bottom-6 -z-10 h-28 rounded-full bg-brand-500/45 blur-3xl" />
      <div className="overflow-hidden rounded-2xl bg-canvas shadow-[0_30px_70px_-34px_rgba(8,10,32,.6),0_0_0_1px_rgba(255,255,255,.12)]">
        <div className="flex h-11 items-center gap-1.5 border-b border-line/80 bg-white px-5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" /><span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="ml-4 truncate rounded-md bg-canvas px-3 py-1 text-[12px] text-muted">nexhr.app/dashboard</span>
        </div>
        <div className="grid lg:grid-cols-[184px_minmax(0,1fr)]">
          <div className="hidden border-r border-line/80 bg-white p-4 lg:block" aria-hidden>
            <div className="flex items-center gap-2.5 px-2 py-1.5">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-[11px] font-bold text-white">SC</span>
              <span className="truncate text-[13px] font-semibold text-ink">Sample Co.</span>
            </div>
            <ul className="mt-5 space-y-1">
              {SIDEBAR.map((s) => (
                <li key={s.label} className={cn("flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px]", s.on ? "bg-brand-50 font-semibold text-brand-700" : "text-muted")}>
                  <s.icon className="h-4 w-4 shrink-0" />{s.label}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 p-4 sm:p-6 lg:p-7">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {STATS.map((s) => (
                <div key={s.k} className={cn(panel, "flex flex-col-reverse px-4 py-4")}>
                  <dt className="mt-2 truncate text-[12px] text-muted">{s.k}</dt>
                  <dd className="font-display text-[28px] font-semibold leading-none tracking-tight text-ink tabular-nums">{s.v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)] sm:gap-4">
              <AttendanceChart />
              <div className="hidden sm:grid"><ClockCard /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="mk-float absolute -left-10 -bottom-9 z-10 min-w-[216px]">
          <div className={cn(accent, "p-4")}>
            <p className="flex items-center gap-2 text-[12px] font-medium text-muted"><span className="grid h-6 w-6 place-items-center rounded-md bg-brand-50 text-brand-600"><Banknote className="h-3.5 w-3.5" aria-hidden /></span>Payroll ready, net pay</p>
            <p data-testid="hero-netpay" className="mt-3 font-display text-[22px] font-semibold leading-none tracking-tight text-ink"><Counter value={convert(NET_PAY_USD)} duration={1800} format={(n) => formatCurrency(n, code)} /></p>
          </div>
        </div>
        <div className="mk-float-slow absolute -right-10 -top-7 z-10">
          <div className={cn(accent, "flex items-center gap-3 py-3 pl-3 pr-5")}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-white"><Check className="h-4 w-4" aria-hidden /></span>
            <p className="text-[13px] font-semibold text-ink">Leave approved<span className="block text-[12px] font-normal text-muted">Annual leave · 2 days</span></p>
          </div>
        </div>
      </div>
      <figcaption className="sr-only">Product illustration with sample data. The check-in button is interactive.</figcaption>
    </figure>
  );
}
