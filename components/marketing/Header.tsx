"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";
import { CurrencySelect, CurrencySwitcher } from "./currency";
import { Wordmark, btnPrimary, btnSecondary } from "./parts";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Fixed site header: plain over the top of the page, white with a hairline after scrolling, full-screen menu on small screens. */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close on navigation and when the viewport grows to the desktop layout.
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // While open: lock page scroll, close on Escape, keep Tab inside the header bar + menu.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const focusables = () => [barRef.current, menuRef.current].flatMap((root) =>
      root ? Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), select")).filter((el) => el.offsetParent !== null) : []);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); return; }
      if (e.key !== "Tab") return;
      const els = focusables();
      if (els.length === 0) return;
      const first = els[0], last = els[els.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!active || !els.includes(active)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { html.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open]);

  const isOn = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  // The home page opens on a navy hero: until the visitor scrolls, the bar is transparent with white text.
  const onDark = pathname === "/" && !scrolled && !open;

  return (
    <>
      <header ref={barRef} data-scrolled={scrolled ? "" : undefined} data-tone={onDark ? "dark" : "light"} className={cn("fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200",
        open ? "border-line bg-white" : scrolled ? "border-line bg-white/95 backdrop-blur-sm" : "border-transparent bg-transparent")}>
        <div className={cn("relative mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[72px]", onDark && "mk-dark")}>
          <Link href="/" aria-label="NexHR home" className="-ml-1 flex min-h-11 shrink-0 items-center rounded-md px-1" onClick={() => setOpen(false)}><Wordmark onDark={onDark} /></Link>

          {/* Centred on the bar itself, independent of the widths of the logo and the buttons. */}
          <nav aria-label="Main" className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isOn(n.href) ? "page" : undefined}
                className={cn("rounded-md px-2.5 py-2 text-[14px] font-medium transition-colors xl:px-4", onDark ? (isOn(n.href) ? "text-white" : "text-white/70 hover:text-white") : isOn(n.href) ? "text-brand-700" : "text-muted hover:text-ink")}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-1.5 lg:flex xl:gap-2">
            <CurrencySwitcher tone={onDark ? "dark" : "light"} />
            <Link href="/login" className={cn("rounded-md px-2.5 py-2 text-[14px] font-medium transition-colors", onDark ? "text-white/75 hover:text-white" : "text-muted hover:text-ink")}>Sign in</Link>
            <Link href="/register" className={cn(btnPrimary, "h-9 px-3 text-[14px] xl:px-4")}>Start free trial</Link>
          </div>

          <button ref={toggleRef} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
            className={cn("relative -mr-1 grid h-11 w-11 place-items-center rounded-lg border transition-colors lg:hidden", onDark ? "border-white/25 text-white" : "border-line bg-white text-ink")}>
            <span aria-hidden className={cn("absolute h-[1.5px] w-[18px] bg-current transition-transform duration-200", open ? "rotate-45" : "-translate-y-[4px]")} />
            <span aria-hidden className={cn("absolute h-[1.5px] w-[18px] bg-current transition-transform duration-200", open ? "-rotate-45" : "translate-y-[4px]")} />
          </button>
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Site menu" inert={!open} aria-hidden={!open}
        className={cn("fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-white transition-[opacity,visibility] duration-200 lg:hidden", open ? "visible opacity-100" : "invisible opacity-0")}>
        <div className="flex min-h-full flex-col px-5 pb-8 pt-20 sm:px-8">
          <nav aria-label="Mobile">
            <ul>
              {NAV.map((n) => {
                const on = isOn(n.href);
                return (
                  <li key={n.href} className="border-b border-line">
                    <Link href={n.href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined}
                      className={cn("flex min-h-[60px] items-center justify-between gap-4 font-display text-[20px] font-semibold tracking-tight", on ? "text-brand-700" : "text-ink")}>
                      {n.label}
                      <ChevronRight className="h-5 w-5 text-muted" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-10">
            <CurrencySelect />
            <Link href="/register" onClick={() => setOpen(false)} className={cn(btnPrimary, "h-12 text-base")}>Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/login" onClick={() => setOpen(false)} className={cn(btnSecondary, "h-12 text-base")}>Sign in</Link>
            <p className="pt-2 text-center text-[13px] text-muted">14-day free trial. No card required.</p>
          </div>
        </div>
      </div>
    </>
  );
}
