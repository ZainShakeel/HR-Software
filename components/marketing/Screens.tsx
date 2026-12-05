"use client";
/**
 * Real screenshots of the product, shown in a browser frame with tabs to switch between screens.
 * The pictures are taken from a demo company (sample data), never from a customer's workspace.
 */
import { useEffect, useState } from "react";

export interface Screen { key: string; label: string; src: string; alt: string; caption: string }

export function ScreenTabs({ screens, onDark = false }: { screens: Screen[]; onDark?: boolean }) {
  const [active, setActive] = useState(screens[0]!.key);
  const s = screens.find((x) => x.key === active) ?? screens[0]!;
  return (
    <div>
      <div role="tablist" aria-label="Product screens" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {screens.map((x) => {
          const on = x.key === s.key;
          return (
            <button key={x.key} type="button" role="tab" aria-selected={on} onClick={() => setActive(x.key)}
              className={`h-10 shrink-0 rounded-full border px-4 text-[14px] font-semibold transition-colors ${on ? "border-brand-600 bg-brand-600 text-white" : onDark ? "border-white/20 bg-white/5 text-white/80 hover:bg-white/10" : "border-line bg-white text-ink/75 hover:border-brand-300 hover:text-ink"}`}>
              {x.label}
            </button>
          );
        })}
      </div>
      <figure className="mt-5">
        <div className={`overflow-hidden rounded-2xl border shadow-[0_30px_70px_-40px_rgb(21_26_51/0.55)] ${onDark ? "border-white/15 bg-[#0E1230]" : "border-line bg-white"}`}>
          <div className={`flex items-center gap-1.5 border-b px-4 py-2.5 ${onDark ? "border-white/10" : "border-line bg-canvas"}`} aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            <span className={`ml-3 hidden truncate rounded-md px-3 py-1 text-[11.5px] sm:block ${onDark ? "bg-white/10 text-white/60" : "bg-white text-muted"}`}>yourcompany.nexhr.co</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={s.key} src={s.src} alt={s.alt} width={1600} height={1000} loading="lazy" decoding="async" className="block h-auto w-full" />
        </div>
        <figcaption className={`mt-3 text-[13.5px] leading-relaxed ${onDark ? "text-white/65" : "text-muted"}`}>{s.caption} <span className="whitespace-nowrap">Shown with sample data.</span></figcaption>
      </figure>
    </div>
  );
}

/** Three phone screenshots side by side (they scroll sideways on a small screen). */
export function PhoneShots({ shots }: { shots: { src: string; alt: string; label: string }[] }) {
  return (
    <div className="flex gap-5 overflow-x-auto pb-2 sm:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {shots.map((p) => (
        <figure key={p.src} className="w-[210px] shrink-0 sm:w-[230px]">
          <div className="overflow-hidden rounded-[28px] border-[6px] border-[#151A33] bg-[#151A33] shadow-[0_24px_50px_-30px_rgb(21_26_51/0.6)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} width={720} height={1226} loading="lazy" decoding="async" className="block h-auto w-full rounded-[20px]" />
          </div>
          <figcaption className="mt-3 text-center text-[13.5px] font-medium text-ink">{p.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export interface RoleScreen { key: string; role: string; title: string; text: string; points: string[]; src: string; alt: string }

/**
 * Home page: one real dashboard per role. The roles are listed beside the screen; the list moves on by itself
 * until the visitor picks a role, and never moves for people who ask for reduced motion.
 */
export function RoleShowcase({ roles }: { roles: RoleScreen[] }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const r = roles[active]!;

  useEffect(() => {
    if (!auto || hover) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only on wide screens: on a phone the text under the picture changes height, which would move the page.
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % roles.length), 6000);
    return () => window.clearTimeout(id);
  }, [active, auto, hover, roles.length]);

  const pick = (i: number) => { setActive(i); setAuto(false); };

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-10" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      {/* Roles: a scrolling row of pills on small screens, a list of cards on desktop */}
      <div role="tablist" aria-label="Dashboards by role" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:gap-3 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
        {roles.map((x, i) => {
          const on = i === active;
          return (
            <button key={x.key} type="button" role="tab" aria-selected={on} onClick={() => pick(i)}
              className={`relative shrink-0 overflow-hidden rounded-full border px-4 py-2.5 text-left transition-colors lg:rounded-2xl lg:px-5 lg:py-4 ${on ? "border-brand-600 bg-brand-600 text-white lg:border-brand-300 lg:bg-white lg:text-ink lg:shadow-[0_18px_40px_-26px_rgb(56_72_224/0.7)]" : "border-line bg-white text-ink/75 hover:border-brand-300 hover:text-ink"}`}>
              <span className="flex items-center gap-3">
                <span className={`hidden h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-[13px] font-bold lg:grid ${on ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className="block whitespace-nowrap text-[14px] font-semibold lg:text-[16px]">{x.role}</span>
                  <span className={`hidden text-[13.5px] leading-snug lg:block ${on ? "text-muted" : "text-muted/90"}`}>{x.title}</span>
                </span>
              </span>
              {/* progress line while this role is on screen and the list is moving by itself */}
              {on && auto && <span aria-hidden className="rs-bar absolute inset-x-0 bottom-0 hidden h-[3px] origin-left bg-brand-500 lg:block" style={{ animationPlayState: hover ? "paused" : "running" }} />}
            </button>
          );
        })}
      </div>

      <div className="min-w-0">
        <figure className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_70px_-40px_rgb(21_26_51/0.55)]">
          <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-4 py-2.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            <span className="ml-3 hidden truncate rounded-md bg-white px-3 py-1 text-[11.5px] text-muted sm:block">yourcompany.nexhr.co/dashboard</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={r.key} src={r.src} alt={r.alt} width={1600} height={1000} loading="lazy" decoding="async" className="rs-img block h-auto w-full" />
        </figure>
        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
          <div>
            <p className="font-display text-[19px] font-bold tracking-tight text-ink lg:hidden">{r.title}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-muted lg:mt-0">{r.text}</p>
          </div>
          <ul className="flex flex-wrap gap-2 sm:max-w-[300px] sm:justify-end">
            {r.points.map((p) => <li key={p} className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[12.5px] font-medium text-brand-800">{p}</li>)}
          </ul>
        </div>
        <p className="mt-3 text-[12.5px] text-muted">Real screens from the product, shown with sample data.</p>
      </div>
      <style>{`
        @keyframes rs-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes rs-in { from { opacity: 0; } to { opacity: 1; } }
        .rs-bar { animation: rs-fill 6s linear both; }
        .rs-img { animation: rs-in .35s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .rs-bar, .rs-img { animation: none; } .rs-bar { display: none; } }
      `}</style>
    </div>
  );
}
