"use client";
/**
 * Offer pop-up shown in the middle of the screen once the visitor reaches the 3rd section of a page.
 * Shown once per visit; closes with the X, the Escape key, a click outside, or "Maybe later".
 * Edit the wording in OFFERS — keep every offer true to what you actually give customers.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarCheck, Gift, Headset, X } from "lucide-react";
import { SUPPORT_PHONE } from "./ContactWidgets";

const OFFERS = [
  { icon: Gift, title: "14 days free", text: "Every module unlocked. No card needed to start." },
  { icon: CalendarCheck, title: "2 months free on yearly plans", text: "Pay for ten months, use NexHR for twelve." },
  { icon: Headset, title: "Free guided setup", text: "Our team helps you add your people and run the first payroll." },
];
const KEY = "nexhr_offer_seen";
/** Pages where the pop-up would only get in the way. */
const QUIET = ["/register", "/contact", "/terms", "/privacy"];
/** Which section (1-based) triggers the pop-up when its top reaches the middle of the screen. */
const TRIGGER_SECTION = 3;

export function OfferBanner() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const quiet = QUIET.some((p) => pathname.startsWith(p));

  const close = useCallback(() => {
    setEntered(false);
    setTimeout(() => setOpen(false), 200);
    try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode */ }
  }, []);

  // Open when the visitor reaches the trigger section (or has scrolled far on a short page).
  useEffect(() => {
    if (quiet) return;
    try { if (sessionStorage.getItem(KEY) === "1") return; } catch { /* private mode */ }
    let done = false;
    const check = () => {
      if (done) return;
      const sections = document.querySelectorAll("main section");
      const target = sections[Math.min(TRIGGER_SECTION, sections.length) - 1] as HTMLElement | undefined;
      const reached = target ? target.getBoundingClientRect().top <= window.innerHeight * 0.5 : window.scrollY > window.innerHeight * 2;
      if (reached && window.scrollY > 200) {
        done = true;
        setOpen(true);
        try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
      }
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [quiet, pathname]);

  // Entrance animation, focus, Escape and scroll lock while open.
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => setEntered(true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, close]);

  if (!open || quiet) return null;
  const demo = `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, "")}?text=${encodeURIComponent("Hi NexHR, I would like to book a demo.")}`;

  return (
    <div className={`fixed inset-0 z-[60] grid place-items-center p-4 transition-opacity duration-200 print:hidden ${entered ? "opacity-100" : "opacity-0"}`}>
      <div aria-hidden onClick={close} className="absolute inset-0 bg-noir-950/60 backdrop-blur-[3px]" />
      <div role="dialog" aria-modal="true" aria-labelledby="offer-title"
        className={`relative grid max-h-[calc(100dvh-2rem)] w-full max-w-[860px] overflow-y-auto rounded-3xl bg-white shadow-[0_40px_100px_-20px_rgb(14_18_48/0.6)] transition-transform duration-300 ease-out md:grid-cols-[0.95fr_1.05fr] ${entered ? "translate-y-0 scale-100" : "translate-y-4 scale-95"}`}>
        <button ref={closeRef} type="button" onClick={close} aria-label="Close offers" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-muted shadow-sm ring-1 ring-black/5 hover:text-ink md:bg-canvas"><X className="h-4 w-4" /></button>

        {/* Left: the headline on navy */}
        <div className="relative overflow-hidden bg-noir-900 px-7 py-8 text-white sm:px-9 sm:py-10">
          <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-500/45 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-32 right-0 h-64 w-64 rounded-full bg-brand-400/25 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:44px_44px]" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-brand-200 ring-1 ring-white/15"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-300" />Welcome offer</span>
            <p id="offer-title" className="mt-5 font-display text-[30px] font-bold leading-[1.1] tracking-tight sm:text-[36px]">Try everything.<br /><span className="text-brand-300">Pay nothing</span> for 14 days.</p>
            <p className="mt-4 max-w-xs text-[14.5px] leading-relaxed text-white/70">Set up your company, add your team and run a real payroll before you decide.</p>
            <div className="mt-7 hidden items-end gap-3 md:flex">
              <span className="font-display text-[84px] font-extrabold leading-[0.8] tracking-tighter">14</span>
              <span className="pb-1 text-[13px] font-semibold uppercase leading-tight tracking-[0.14em] text-white/70">days<br />free</span>
            </div>
          </div>
        </div>

        {/* Right: the offers and actions */}
        <div className="px-6 py-7 sm:px-8 sm:py-9">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-brand-600">What you get</p>
          <ul className="mt-4 space-y-3">
            {OFFERS.map((o) => (
              <li key={o.title} className="flex gap-3.5 rounded-2xl border border-line p-3.5 transition-colors hover:border-brand-300 hover:bg-brand-50/40">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><o.icon className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-snug text-ink">{o.title}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-snug text-muted">{o.text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <Link href="/register" onClick={close} className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand-600 px-4 text-[15px] font-semibold text-white shadow-[0_10px_28px_-10px_rgb(56_72_224/0.9)] hover:bg-brand-700">Start free trial<ArrowRight className="h-4 w-4" /></Link>
            <a href={demo} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-xl border border-line px-4 text-[15px] font-semibold text-ink hover:bg-canvas">Book a demo</a>
          </div>
          <button type="button" onClick={close} className="mx-auto mt-4 block min-h-11 px-3 text-[13.5px] font-medium text-muted underline-offset-4 hover:text-ink hover:underline">Maybe later</button>
        </div>
      </div>
    </div>
  );
}
