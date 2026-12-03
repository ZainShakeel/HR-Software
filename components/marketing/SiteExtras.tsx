"use client";
/** Small site-wide helpers for the public pages: reading-progress bar, back-to-top button and the cookie notice. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function SiteExtras() {
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [cookieOk, setCookieOk] = useState(true);

  useEffect(() => {
    try { setCookieOk(localStorage.getItem("nexhr_cookie_notice") === "1"); } catch { setCookieOk(false); }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setScrolled(window.scrollY > 900);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const accept = () => { setCookieOk(true); try { localStorage.setItem("nexhr_cookie_notice", "1"); } catch { /* ignore */ } };

  return (
    <>
      {/* reading progress */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-0.5 print:hidden">
        <div className="h-full origin-left bg-brand-500 transition-transform duration-100" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {/* back to top, stacked above the call button */}
      <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" tabIndex={scrolled ? 0 : -1}
        className={`fixed bottom-[5.25rem] right-[1.375rem] z-40 grid h-11 w-11 place-items-center rounded-full bg-white text-ink shadow-[0_8px_24px_-10px_rgb(14_18_48/0.45)] ring-1 ring-black/10 transition-all duration-300 hover:text-brand-600 sm:bottom-[6.25rem] sm:right-[1.875rem] print:hidden ${scrolled ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}>
        <ArrowUp className="h-5 w-5" />
      </button>

      {/* cookie notice */}
      {!cookieOk && (
        <div role="region" aria-label="Cookie notice" className="fixed inset-x-3 bottom-[5.5rem] z-[45] mx-auto flex max-w-xl flex-col gap-3 rounded-2xl bg-white p-4 text-[13.5px] leading-relaxed text-ink/80 shadow-[0_20px_50px_-18px_rgb(14_18_48/0.5)] ring-1 ring-black/10 sm:bottom-6 sm:flex-row sm:items-center sm:gap-4 print:hidden">
          <p className="min-w-0 flex-1">We use only essential cookies, to keep you signed in and remember choices such as your currency. See our <Link href="/privacy" className="font-medium text-brand-600 underline-offset-4 hover:underline">Privacy Policy</Link>.</p>
          <button type="button" onClick={accept} className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-noir-900 px-5 text-[14px] font-semibold text-white hover:bg-noir-800">Got it</button>
        </div>
      )}
    </>
  );
}
