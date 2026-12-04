"use client";
/**
 * Offer pop-ups on the public site. Content, layout and timing come from Platform -> Offers (GET /api/offer):
 *   placement "section": opens when the visitor reaches the 3rd section of a page;
 *   placement "visit":   opens by itself in the middle of the screen a few seconds after the visitor arrives.
 * Each offer is shown once per visit (again after it is edited). Two offers never show together or back to back.
 * Closes with the X, the Escape key, a click outside, or "Maybe later".
 */
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { PublicOffer } from "@/lib/offers";
import { OfferCard } from "./OfferCard";

const KEY = "nexhr_offer_seen";
/** Pages where a pop-up would only get in the way. */
const QUIET = ["/register", "/contact", "/terms", "/privacy"];
/** Which section (1-based) triggers the "section" offer when its top reaches the middle of the screen. */
const TRIGGER_SECTION = 3;
/** How long after arriving the "visit" offer opens. */
const VISIT_DELAY_MS = 3500;
/** Quiet time after one pop-up closes before another may open. */
const GAP_MS = 8000;

/** Offers already shown this visit, as "id:version" entries. The value "1" hides every offer. */
function seenList(): string[] { try { return (sessionStorage.getItem(KEY) || "").split(",").filter(Boolean); } catch { return []; } }
const tag = (o: PublicOffer) => `${o.id}:${o.version}`;

export function OfferBanner() {
  const pathname = usePathname();
  const [offers, setOffers] = useState<PublicOffer[]>([]);
  const [current, setCurrent] = useState<PublicOffer | null>(null);
  const [entered, setEntered] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const showing = useRef(false);
  const lastClosed = useRef(0);
  const quiet = QUIET.some((p) => pathname.startsWith(p));

  useEffect(() => {
    let alive = true;
    fetch("/api/offer").then((r) => r.json()).then((d: { offers?: PublicOffer[] }) => { if (alive) setOffers(d.offers ?? []); }).catch(() => { /* no offers */ });
    return () => { alive = false; };
  }, []);

  const close = useCallback(() => {
    setEntered(false);
    lastClosed.current = Date.now();
    setTimeout(() => { setCurrent(null); showing.current = false; }, 200);
  }, []);

  // The "visit" offer: opens by itself shortly after the page is opened (once per visit).
  useEffect(() => {
    if (quiet) return;
    const offer = offers.find((o) => o.placement === "visit");
    if (!offer) return;
    const t = setTimeout(() => {
      const seen = seenList();
      if (showing.current || seen.includes("1") || seen.includes(tag(offer)) || document.body.style.overflow === "hidden") return;
      showing.current = true;
      try { sessionStorage.setItem(KEY, [...seen, tag(offer)].join(",")); } catch { /* private mode */ }
      setCurrent(offer);
    }, VISIT_DELAY_MS);
    return () => clearTimeout(t);
  }, [quiet, pathname, offers]);

  // The "section" offer: decide on every scroll whether it is due.
  useEffect(() => {
    if (quiet || offers.length === 0) return;
    const check = () => {
      if (showing.current || Date.now() - lastClosed.current < GAP_MS || window.scrollY < 200) return;
      if (document.body.style.overflow === "hidden") return; // another dialog has the screen
      const seen = seenList();
      if (seen.includes("1")) return;
      const sections = document.querySelectorAll("main section");
      const third = sections[Math.min(TRIGGER_SECTION, sections.length) - 1] as HTMLElement | undefined;
      const atSection = third ? third.getBoundingClientRect().top <= window.innerHeight * 0.5 : window.scrollY > window.innerHeight * 2;
      const due = offers.find((o) => o.placement === "section" && !seen.includes(tag(o)) && atSection);
      if (!due) return;
      showing.current = true;
      try { sessionStorage.setItem(KEY, [...seen, tag(due)].join(",")); } catch { /* private mode */ }
      setCurrent(due);
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [quiet, pathname, offers]);

  // Entrance animation, focus, Escape and scroll lock while open.
  useEffect(() => {
    if (!current) return;
    const raf = requestAnimationFrame(() => setEntered(true));
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [current, close]);

  if (!current || quiet) return null;
  return (
    <div className={`fixed inset-0 z-[60] grid place-items-center p-4 transition-opacity duration-200 print:hidden ${entered ? "opacity-100" : "opacity-0"}`}>
      <div aria-hidden onClick={close} className="absolute inset-0 bg-noir-950/60 backdrop-blur-[3px]" />
      <div role="dialog" aria-modal="true" aria-labelledby="offer-title" data-placement={current.placement}
        className={`relative flex max-h-[calc(100dvh-2rem)] w-full flex-col items-center overflow-y-auto transition-transform duration-300 ease-out ${entered ? "translate-y-0 scale-100" : "translate-y-4 scale-95"}`}>
        <div className="relative w-fit max-w-full rounded-3xl shadow-[0_40px_100px_-20px_rgb(14_18_48/0.6)]">
          <button ref={closeRef} type="button" onClick={close} aria-label="Close offers" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-muted shadow-sm ring-1 ring-black/5 hover:text-ink"><X className="h-4 w-4" /></button>
          <OfferCard offer={current} onAction={close} />
        </div>
        <button type="button" onClick={close} className="mt-3 min-h-11 shrink-0 rounded-full px-4 text-[13.5px] font-medium text-white/85 underline-offset-4 hover:text-white hover:underline">Maybe later</button>
      </div>
    </div>
  );
}
