"use client";
/**
 * Real screenshots of the product, shown in a browser frame with tabs to switch between screens.
 * The pictures are taken from a demo company (sample data), never from a customer's workspace.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Check, ClipboardCheck, User, Users, type LucideIcon } from "lucide-react";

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

export interface RoleScreen { key: string; role: string; title: string; text: string; points: string[]; callouts: string[][]; src: string; alt: string }

const ROLE_ICON: Record<string, LucideIcon> = { owner: Building2, hr: ClipboardCheck, manager: Users, employee: User };
const ROLE_TONE: Record<string, string> = { owner: "from-amber-300 to-orange-400", hr: "from-sky-300 to-brand-400", manager: "from-emerald-300 to-teal-400", employee: "from-fuchsia-300 to-violet-400" };

/**
 * Home page: one real dashboard per role, on a navy stage. Roles are chosen from the bar on top; the screen is
 * tilted slightly with highlight cards floating beside it. It moves on by itself on wide screens until the visitor
 * picks a role, and never moves for people who ask for reduced motion.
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
  const tone = ROLE_TONE[r.key] ?? ROLE_TONE.hr;

  return (
    <div className="rs-stage mk-dark relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0F2B] px-4 pb-8 pt-7 sm:rounded-[36px] sm:px-8 sm:pb-12 sm:pt-10 lg:px-12 lg:pb-14"
      onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      {/* glow and grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-brand-500/35 blur-[110px]" />
        <div className="absolute -right-20 top-1/3 h-[380px] w-[380px] rounded-full bg-fuchsia-500/20 blur-[120px]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0B0F2B] to-transparent" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]" />
      </div>

      {/* role bar */}
      <div className="relative flex justify-start sm:justify-center">
        <div role="tablist" aria-label="Dashboards by role" className="flex max-w-full gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-white/[0.06] p-1.5 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {roles.map((x, i) => {
            const on = i === active;
            const Icon = ROLE_ICON[x.key] ?? User;
            return (
              <button key={x.key} type="button" role="tab" aria-selected={on} onClick={() => pick(i)}
                className={`relative flex h-11 shrink-0 items-center gap-2 overflow-hidden rounded-full px-4 text-[14px] font-semibold transition-colors sm:px-5 ${on ? "bg-white text-[#0B0F2B] shadow-[0_8px_24px_-8px_rgb(255_255_255/0.55)]" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
                <Icon className="h-4 w-4" aria-hidden />{x.role}
                {on && auto && <span aria-hidden className="rs-bar absolute inset-x-0 bottom-0 hidden h-[3px] origin-left bg-brand-500 lg:block" style={{ animationPlayState: hover ? "paused" : "running" }} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* headline for the chosen role */}
      <div key={`t-${r.key}`} className="rs-in relative mx-auto mt-8 max-w-2xl text-center sm:mt-10">
        <h3 className="font-display text-[26px] font-bold leading-[1.15] tracking-tight text-white sm:text-[36px]">
          <span className={`bg-gradient-to-r ${tone} bg-clip-text text-transparent`}>{r.role}:</span> {r.title.charAt(0).toLowerCase() + r.title.slice(1)}
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-[15.5px] leading-relaxed text-white/70 sm:text-[17px]">{r.text}</p>
      </div>

      {/* the screen, tilted, with highlight cards */}
      <div className="rs-persp relative mx-auto mt-8 max-w-[980px] sm:mt-10 lg:mt-2">
        <div aria-hidden className={`absolute inset-x-[8%] -top-6 h-24 rounded-full bg-gradient-to-r ${tone} opacity-40 blur-[60px]`} />
        <figure className="rs-tilt relative overflow-hidden rounded-xl border border-white/15 bg-[#0E1230] shadow-[0_50px_120px_-30px_rgb(0_0_0/0.85)] sm:rounded-2xl">
          <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-4 py-2.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            <span className="ml-3 hidden truncate rounded-md bg-white/10 px-3 py-1 text-[11.5px] text-white/60 sm:block">yourcompany.nexhr.co/dashboard</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={r.key} src={r.src} alt={r.alt} width={1600} height={1000} loading="lazy" decoding="async" className="rs-in block h-auto w-full" />
        </figure>
        {/* floating highlights (wide screens) */}
        {r.callouts.map(([big, small], i) => (
          <div key={`${r.key}-${i}`} aria-hidden
            className={`rs-float absolute hidden w-[210px] rounded-2xl border border-white/60 bg-white/95 p-4 text-left shadow-[0_24px_50px_-20px_rgb(0_0_0/0.6)] backdrop-blur lg:block ${i === 0 ? "-left-16 top-[18%]" : i === 1 ? "-right-14 top-[54%]" : "-left-10 bottom-[9%]"}`}
            style={{ animationDelay: `${i * 0.9}s` }}>
            <span className={`mb-2 block h-1.5 w-10 rounded-full bg-gradient-to-r ${tone}`} />
            <span className="block font-display text-[16px] font-bold leading-tight tracking-tight text-[#151A33]">{big}</span>
            <span className="mt-1 block text-[12.5px] leading-snug text-[#5F6683]">{small}</span>
          </div>
        ))}
      </div>

      {/* what this role gets, and the next step */}
      <div className="relative mx-auto mt-8 flex max-w-[980px] flex-col items-center gap-6 sm:mt-12 lg:flex-row lg:justify-between">
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 lg:justify-start">
          {r.points.map((p) => <li key={p} className="flex items-center gap-2 text-[14.5px] font-medium text-white/85"><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br ${tone}`}><Check className="h-3 w-3 text-[#0B0F2B]" strokeWidth={3.5} aria-hidden /></span>{p}</li>)}
        </ul>
        <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
          <Link href="/register" className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-[#0B0F2B] transition-transform hover:-translate-y-0.5">Try it with your team<ArrowRight className="h-4 w-4" aria-hidden /></Link>
          <Link href="/features#screens" className="inline-flex h-12 items-center rounded-xl border border-white/25 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10">More screens</Link>
        </div>
      </div>
      <p className="relative mt-6 text-center text-[12.5px] text-white/45">Real screens from the product, shown with sample data.</p>

      <style>{`
        @keyframes rs-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes rs-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes rs-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
        .rs-bar { animation: rs-fill 6s linear both; }
        .rs-in { animation: rs-in .45s ease-out both; }
        .rs-float { animation: rs-in .5s ease-out both, rs-float 6s ease-in-out infinite; }
        @media (min-width: 1024px) {
          .rs-persp { perspective: 1800px; }
          .rs-tilt { transform: rotateX(9deg) scale(.97); transform-origin: 50% 100%; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
          .rs-stage:hover .rs-tilt { transform: rotateX(0deg) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) { .rs-bar, .rs-in, .rs-float { animation: none; } .rs-bar { display: none; } .rs-tilt { transform: none !important; transition: none; } }
      `}</style>
    </div>
  );
}
