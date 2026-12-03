"use client";
/**
 * Offer banner that slides up once the visitor has scrolled a little. Dismissing it hides it for the rest of the visit.
 * Edit the wording in OFFER — keep it true to what you actually offer.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { SUPPORT_PHONE } from "./ContactWidgets";

const OFFER = {
  tag: "Free for 14 days",
  title: "Run your next payroll on NexHR, free",
  text: "Full access to every module during the trial. No card needed, and our team helps you set up.",
  points: ["All 12 modules included", "No card required", "Setup help on WhatsApp"],
  primary: { label: "Start free trial", href: "/register" },
  secondary: { label: "Book a demo" },
};
const KEY = "nexhr_offer_dismissed";
/** Pages where the banner would only get in the way. */
const QUIET = ["/register", "/contact", "/terms", "/privacy"];

export function OfferBanner() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [gone, setGone] = useState(true);

  useEffect(() => {
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(KEY) === "1"; } catch { /* private mode */ }
    setGone(dismissed);
    if (dismissed) return;
    const onScroll = () => { if (window.scrollY > Math.min(700, window.innerHeight * 0.8)) setShow(true); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (gone || QUIET.some((p) => pathname.startsWith(p))) return null;
  const close = () => { setShow(false); setGone(true); try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ } };
  const demo = `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, "")}?text=${encodeURIComponent("Hi NexHR, I would like to book a demo.")}`;

  return (
    <aside aria-label="Free trial offer" aria-hidden={!show}
      className={`fixed inset-x-3 bottom-[5.5rem] z-30 mx-auto max-w-3xl transition-all duration-500 ease-out sm:inset-x-24 sm:bottom-6 print:hidden ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"}`}>
      <div className="relative overflow-hidden rounded-2xl bg-noir-900 text-white shadow-[0_30px_70px_-20px_rgb(14_18_48/0.65)] ring-1 ring-white/10">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-brand-500/40 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 left-10 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl" />
        <button type="button" onClick={close} aria-label="Close offer" tabIndex={show ? 0 : -1} className="absolute right-2.5 top-2.5 z-10 grid h-9 w-9 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
        <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
          <div className="min-w-0 flex-1 pr-8 sm:pr-0">
            <span className="inline-flex items-center rounded-full bg-brand-500/25 px-2.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-brand-200">{OFFER.tag}</span>
            <p className="mt-2.5 font-display text-[19px] font-bold leading-snug tracking-tight sm:text-[21px]">{OFFER.title}</p>
            <p className="mt-1.5 hidden text-[14px] leading-relaxed text-white/70 sm:block">{OFFER.text}</p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-white/75">
              {OFFER.points.map((t) => <li key={t} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-brand-300" strokeWidth={3} />{t}</li>)}
            </ul>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:w-52 sm:pr-8">
            <Link href={OFFER.primary.href} tabIndex={show ? 0 : -1} className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-brand-500 px-4 text-[14.5px] font-semibold text-white shadow-[0_8px_24px_-8px_rgb(76_99_240/0.9)] hover:bg-brand-400">{OFFER.primary.label}<ArrowRight className="h-4 w-4" /></Link>
            <a href={demo} target="_blank" rel="noopener noreferrer" tabIndex={show ? 0 : -1} className="inline-flex h-11 items-center justify-center rounded-lg border border-white/20 px-4 text-[14px] font-medium text-white hover:bg-white/10">{OFFER.secondary.label}</a>
          </div>
        </div>
      </div>
    </aside>
  );
}
