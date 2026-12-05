"use client";
/**
 * Real screenshots of the product, shown in a browser frame with tabs to switch between screens.
 * The pictures are taken from a demo company (sample data), never from a customer's workspace.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, ClipboardCheck, User, Users, type LucideIcon } from "lucide-react";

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

export interface RoleScreen { key: string; role: string; title: string; text: string; points: string[]; callouts?: string[][]; src: string; alt: string }

const ROLE_ICON: Record<string, LucideIcon> = { owner: Building2, hr: ClipboardCheck, manager: Users, employee: User };

/**
 * Home page hero: one real dashboard per role in a plain browser frame. The frame sits half inside the navy hero
 * and half over the light section below (see .hs-overlap / .hs-after in the page). A small bar on top chooses the
 * role. On wide screens it moves on by itself until the visitor picks a role; never for reduced motion.
 */
export function HeroScreens({ roles }: { roles: RoleScreen[] }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const r = roles[active]!;

  useEffect(() => {
    if (!auto || hover) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % roles.length), 7000);
    return () => window.clearTimeout(id);
  }, [active, auto, hover, roles.length]);

  return (
    <div onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <div className="flex justify-start sm:justify-center">
        <div role="tablist" aria-label="Dashboards by role" className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/15 bg-white/[0.07] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {roles.map((x, i) => {
            const on = i === active;
            const Icon = ROLE_ICON[x.key] ?? User;
            return (
              <button key={x.key} type="button" role="tab" aria-selected={on} onClick={() => { setActive(i); setAuto(false); }}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition-colors ${on ? "bg-white text-[#151A33]" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
                <Icon className="h-4 w-4" aria-hidden />{x.role}
              </button>
            );
          })}
        </div>
      </div>

      <figure className="hs-frame mx-auto mt-6">
        <div className="overflow-hidden rounded-xl border border-white/20 bg-white shadow-[0_40px_90px_-35px_rgb(8_12_40/0.75)] sm:rounded-2xl">
          <div className="flex items-center gap-1.5 border-b border-line bg-[#F4F6FC] px-4 py-2.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            <span className="ml-3 hidden truncate rounded-md bg-white px-3 py-1 text-[11.5px] text-[#5F6683] sm:block">yourcompany.nexhr.co/dashboard</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={r.key} src={r.src} alt={r.alt} width={1600} height={1000} decoding="async" className="hs-in block h-auto w-full" />
        </div>
        {/* sits on the light section below the hero */}
        <figcaption className="hs-caption mt-5 flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-between sm:text-left">
          <span className="text-[15px] leading-snug text-[#5F6683]"><span className="font-semibold text-[#151A33]">{r.role}.</span> {r.title}. <span className="whitespace-nowrap text-[13px]">Real screen, sample data.</span></span>
          <Link href="/features#screens" className="inline-flex shrink-0 items-center gap-1.5 text-[14.5px] font-semibold text-brand-700 hover:text-brand-800">See more screens<ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </figcaption>
      </figure>
      <style>{`
        @keyframes hs-in { from { opacity: 0; } to { opacity: 1; } }
        .hs-in { animation: hs-in .4s ease-out both; }
        @media (prefers-reduced-motion: reduce) { .hs-in { animation: none; } }
      `}</style>
    </div>
  );
}
