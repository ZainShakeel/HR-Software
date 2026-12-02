"use client";
import { useEffect, useRef, useState } from "react";
import { Banknote, CalendarDays, Check, Clock, LayoutDashboard, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/format";
import { formatCurrency } from "@/lib/currency";
import { useCurrency } from "./currency";
import { Counter } from "./motion";

/** Sample monthly net pay for 42 employees, in USD. */
const NET_PAY_USD = 126_400;
/** Tilt of the window at the top of the page, easing to flat as the visitor scrolls. */
const TILT_DEG = 15, FLAT_AFTER = 0.7;

const two = (n: number) => String(n).padStart(2, "0");
const RAIL = [LayoutDashboard, Users, Clock, CalendarDays, Banknote];
const KPIS = [{ k: "Employees", v: 42, suffix: "" }, { k: "Present today", v: 38, suffix: "" }, { k: "On time this week", v: 94, suffix: "%" }];

/** Attendance over the week as points in a 600 × 200 box (y grows downwards). */
const POINTS: [number, number][] = [[0, 138], [100, 112], [200, 124], [300, 84], [400, 98], [500, 58], [588, 44]];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"];
const LINE_PATH = POINTS.reduce((d, [x, y], i) => {
  if (i === 0) return `M ${x} ${y}`;
  const [px, py] = POINTS[i - 1], mid = (px + x) / 2;
  return `${d} C ${mid} ${py}, ${mid} ${y}, ${x} ${y}`;
}, "");
const [END_X, END_Y] = POINTS[POINTS.length - 1];

/** Smooth line and area chart that draws itself in, with a pulsing end point and a small tooltip. */
function AttendanceChart() {
  return (
    <div className="mk-tile rounded-2xl p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[14px] font-semibold text-white">Attendance</p>
        <p className="hidden text-[12px] text-white/55 sm:block">This week</p>
      </div>
      <div className="relative mt-4">
        <svg viewBox="0 0 600 200" className="block h-auto w-full overflow-visible" role="img" aria-label="Sample line chart: attendance rising through the week to 95 percent today">
          <defs>
            <linearGradient id="hc-stroke" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#6f87fb" /><stop offset="1" stopColor="#ffffff" /></linearGradient>
            <linearGradient id="hc-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6f87fb" stopOpacity=".42" /><stop offset="1" stopColor="#6f87fb" stopOpacity="0" /></linearGradient>
            <filter id="hc-glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
          </defs>
          {[50, 100, 150].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="rgba(255,255,255,.07)" strokeWidth="1" />)}
          <path className="mk-area" d={`${LINE_PATH} L ${END_X} 200 L 0 200 Z`} fill="url(#hc-fill)" />
          <path className="mk-draw" d={LINE_PATH} pathLength={1} fill="none" stroke="#6f87fb" strokeWidth="7" strokeLinecap="round" filter="url(#hc-glow)" opacity=".7" />
          <path className="mk-draw" d={LINE_PATH} pathLength={1} fill="none" stroke="url(#hc-stroke)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div aria-hidden className="mk-end absolute" style={{ left: `${(END_X / 600) * 100}%`, top: `${(END_Y / 200) * 100}%` }}>
          <span className="mk-dot absolute -left-[6px] -top-[6px] h-3 w-3 rounded-full bg-white shadow-[0_0_14px_3px_rgba(154,176,255,.9)]" />
          <span className="mk-glass-card absolute -top-12 right-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-white">95% present</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-[12px] text-white/50" aria-hidden>{DAYS.map((d) => <span key={d} className="last:text-white/85">{d}</span>)}</div>
    </div>
  );
}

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
  return (
    <div className="mk-tile flex flex-col rounded-2xl p-5">
      <p className="flex items-center gap-1.5 text-[12px] text-white/60"><MapPin className="h-3.5 w-3.5 text-brand-300" aria-hidden />Head office</p>
      <p className="mt-3 font-display text-[38px] font-light leading-none tracking-[-0.03em] text-white tabular-nums" aria-hidden>
        {hm}<span className="ml-1.5 text-[15px] font-medium tracking-normal text-brand-300">{now ? two(now.getSeconds()) : "--"}</span>
      </p>
      <button type="button" onClick={() => setCheckedIn((c) => (c ? null : hm))} aria-pressed={!!checkedIn}
        className={cn("mt-5 flex h-11 w-full items-center justify-center rounded-xl text-[14px] font-semibold transition-colors",
          checkedIn ? "border border-white/20 text-white hover:bg-white/[0.07]" : "mk-cta-glow bg-brand-500 text-white hover:bg-brand-400")}>
        {checkedIn ? "Check out" : "Check in"}
      </button>
      <p className="mt-3 min-h-[18px] text-[12px] text-white/55" aria-live="polite">
        {checkedIn ? <span className="mk-fade-in inline-flex items-center gap-1.5 font-medium text-brand-200"><Check className="h-3.5 w-3.5" aria-hidden />Checked in at {checkedIn}</span> : "Shift 09:00 to 18:00"}
      </p>
    </div>
  );
}

/** Ring showing how much of the month's payroll is ready. */
function PayrollRing() {
  const r = 22, c = 2 * Math.PI * r, done = 0.86;
  return (
    <div className="mk-tile flex items-center gap-4 rounded-2xl p-5">
      <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0 -rotate-90" aria-hidden>
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" stroke="rgba(255,255,255,.1)" />
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" strokeLinecap="round" stroke="#9ab0ff" strokeDasharray={`${done * c} ${c}`} style={{ filter: "drop-shadow(0 0 5px rgba(154,176,255,.8))" }} />
      </svg>
      <p className="min-w-0 text-[14px] font-semibold text-white">Payroll ready<span className="block text-[12px] font-normal text-white/55">36 of 42 payslips</span></p>
    </div>
  );
}

/**
 * The hero showcase: a dark glass app window in perspective that eases flat on scroll, with glass cards floating at
 * different depths. Sample data; the check-in button works.
 */
export function HeroComposition() {
  const { code, convert } = useCurrency();
  const stage = useRef<HTMLElement>(null);
  const tilt = useRef<HTMLDivElement>(null);

  // Scroll-linked tilt and pointer parallax. Both are skipped under reduced motion; the stylesheet keeps phones flat.
  useEffect(() => {
    const el = tilt.current, root = stage.current;
    if (!el || !root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const p = Math.max(0, Math.min(1, window.scrollY / (window.innerHeight * FLAT_AFTER)));
      const eased = 1 - Math.pow(1 - p, 2);
      el.style.transform = `rotateX(${(TILT_DEG * (1 - eased)).toFixed(2)}deg) scale(${(0.93 + 0.07 * eased).toFixed(4)})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const area = root.closest("section");
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || window.innerWidth < 1024) return;
      const r = root.getBoundingClientRect();
      root.style.setProperty("--mx", Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2))).toFixed(3));
      root.style.setProperty("--my", Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2))).toFixed(3));
    };
    const onLeave = () => { root.style.setProperty("--mx", "0"); root.style.setProperty("--my", "0"); };
    area?.addEventListener("pointermove", onMove, { passive: true });
    area?.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll);
      area?.removeEventListener("pointermove", onMove); area?.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <figure ref={stage} className="mk-stage relative mx-auto max-w-[1000px] lg:mx-12 xl:mx-auto">
      <div aria-hidden className="pointer-events-none absolute -inset-x-16 -top-28 -z-10 h-[460px] bg-[radial-gradient(closest-side,rgba(76,99,240,.5),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-[8%] -bottom-10 -z-10 h-32 rounded-full bg-brand-500/60 blur-3xl" />

      <div ref={tilt} className="mk-tilt" style={{ transform: `rotateX(${TILT_DEG}deg) scale(0.93)` }}>
        <div className="mk-window shadow-[0_60px_120px_-40px_rgba(8,10,32,.9)]">
          <div className="mk-window-body overflow-hidden">
            <div className="flex h-11 items-center gap-1.5 border-b border-white/10 px-5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" /><span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="ml-4 hidden truncate rounded-md bg-white/[0.07] px-3 py-1 text-[12px] text-white/55 sm:block">nexhr.app/dashboard</span>
            </div>
            <div className="grid lg:grid-cols-[68px_minmax(0,1fr)]">
              <ul className="hidden flex-col items-center gap-2 border-r border-white/10 py-5 lg:flex" aria-hidden>
                {RAIL.map((Icon, i) => (
                  <li key={i} className={cn("grid h-10 w-10 place-items-center rounded-xl", i === 0 ? "bg-brand-500 text-white shadow-[0_8px_22px_-6px_rgba(76,99,240,.9)]" : "text-white/45")}><Icon className="h-[18px] w-[18px]" /></li>
                ))}
              </ul>
              <div className="min-w-0 p-4 sm:p-6 lg:p-8">
                <dl className="grid grid-cols-3 gap-3 sm:gap-4">
                  {KPIS.map((s) => (
                    <div key={s.k} className="mk-tile flex flex-col-reverse rounded-2xl px-3.5 py-4 sm:px-5 sm:py-5">
                      <dt className="mt-2 text-[12px] leading-snug text-white/60 sm:text-[13px]">{s.k}</dt>
                      <dd className="font-display text-[30px] font-light leading-none tracking-[-0.03em] text-white sm:text-[44px]"><Counter value={s.v} suffix={s.suffix} duration={1800} /></dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-[minmax(0,1fr)_230px]">
                  <AttendanceChart />
                  <div className="hidden gap-3 sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:content-start">
                    <ClockCard />
                    <PayrollRing />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating glass cards. They sit on the window's corners and edges, clear of its content. */}
      <div className="mk-depth absolute -top-6 right-2 z-10 sm:-right-4 lg:-right-12 lg:-top-8" style={{ "--depth": "18px" } as React.CSSProperties}>
        <div className="mk-slide-in"><div className="mk-float-slow mk-glass-card flex items-center gap-3 rounded-2xl py-2.5 pl-2.5 pr-4 sm:py-3 sm:pl-3 sm:pr-5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-white shadow-[0_0_18px_rgba(76,99,240,.9)]"><Check className="h-4 w-4" aria-hidden /></span>
          <p className="text-[13px] font-semibold text-white">Leave approved<span className="block text-[12px] font-normal text-white/60">Annual leave · 2 days</span></p>
        </div></div>
      </div>
      <div className="mk-depth absolute -bottom-16 -left-12 z-10 hidden lg:block" style={{ "--depth": "-14px" } as React.CSSProperties}>
        <div className="mk-float mk-glass-card min-w-[220px] rounded-2xl p-4">
          <p className="flex items-center gap-2 text-[12px] font-medium text-white/65"><span className="grid h-6 w-6 place-items-center rounded-md bg-white/10 text-brand-200"><Banknote className="h-3.5 w-3.5" aria-hidden /></span>Payroll ready, net pay</p>
          <p data-testid="hero-netpay" className="mt-3 font-display text-[24px] font-semibold leading-none tracking-tight text-white"><Counter value={convert(NET_PAY_USD)} duration={1800} format={(n) => formatCurrency(n, code)} /></p>
        </div>
      </div>
      <div className="mk-depth absolute -bottom-9 -right-10 z-10 hidden lg:block" style={{ "--depth": "26px" } as React.CSSProperties}>
        <div className="mk-float-slow mk-glass-card flex items-center gap-3 rounded-2xl py-3 pl-3 pr-5">
          <div className="flex -space-x-2" aria-hidden>
            {["MK", "DR", "SM"].map((i) => <span key={i} className="grid h-8 w-8 place-items-center rounded-full border-2 border-noir-800 bg-brand-200 text-[10px] font-bold text-noir-900">{i}</span>)}
          </div>
          <p className="text-[13px] font-semibold text-white">38 present<span className="block text-[12px] font-normal text-white/60">of 42 today</span></p>
        </div>
      </div>
      <figcaption className="sr-only">Product illustration with sample data. The check-in button is interactive.</figcaption>
    </figure>
  );
}
