"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";
import { Wordmark } from "./parts";

const NAV = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/** Fixed site header: transparent over the hero, solid and blurred after scrolling, full-screen menu on small screens. */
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
      root ? Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter((el) => el.offsetParent !== null) : []);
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

  const isOn = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const solid = scrolled || open;

  return (
    <>
      <header ref={barRef} className={cn("fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-500",
        solid ? "border-ivory/10 bg-noir-950/80 backdrop-blur-xl" : "border-transparent bg-transparent", open && "bg-noir-950")}>
        <div className="mx-auto flex h-[68px] w-full max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-20">
          <Link href="/" aria-label="NexHR home" className="-ml-1 flex min-h-11 shrink-0 items-center rounded-lg px-1" onClick={() => setOpen(false)}><Wordmark /></Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={isOn(n.href) ? "page" : undefined}
                className={cn("group relative rounded-full px-4 py-2.5 text-[14px] font-medium tracking-wide transition-colors duration-300", isOn(n.href) ? "text-gold-300" : "text-ivory/70 hover:text-ivory")}>
                {n.label}
                <span aria-hidden className={cn("absolute inset-x-4 bottom-1 h-px origin-left bg-gold-400 transition-transform duration-300", isOn(n.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/login" className="rounded-full px-4 py-2.5 text-[14px] font-medium text-ivory/70 transition-colors hover:text-ivory">Sign in</Link>
            <Link href="/register" className="mk-gold inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-noir-950">Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>

          <button ref={toggleRef} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
            className="relative -mr-1 grid h-11 w-11 place-items-center rounded-full border border-ivory/15 text-ivory lg:hidden">
            <span aria-hidden className={cn("absolute h-px w-[18px] bg-current transition-transform duration-300", open ? "rotate-45" : "-translate-y-[4px]")} />
            <span aria-hidden className={cn("absolute h-px w-[18px] bg-current transition-transform duration-300", open ? "-rotate-45" : "translate-y-[4px]")} />
          </button>
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Site menu" inert={!open} aria-hidden={!open}
        className={cn("fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-noir-950 transition-[opacity,visibility] duration-300 lg:hidden", open ? "visible opacity-100" : "invisible opacity-0")}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="mk-grid absolute inset-0" />
          <div className="absolute bottom-[-14rem] left-1/2 h-[30rem] w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.35),transparent)]" />
        </div>
        <div className="relative flex min-h-full flex-col px-5 pb-8 pt-[92px] sm:px-8">
          <nav aria-label="Mobile">
            <ul className="border-t border-ivory/10">
              {[{ href: "/", label: "Home" }, ...NAV].map((n, i) => {
                const on = n.href === "/" ? pathname === "/" : isOn(n.href);
                return (
                  <li key={n.href} className="border-b border-ivory/10">
                    <Link href={n.href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined}
                      style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}
                      className={cn("flex min-h-[64px] items-center justify-between gap-4 py-3 transition-[opacity,transform] duration-500", open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")}>
                      <span className="flex items-baseline gap-4">
                        <span aria-hidden className="w-6 text-xs font-medium tabular-nums tracking-widest text-gold-400/80">0{i + 1}</span>
                        <span className={cn("font-display text-[32px] font-light leading-none tracking-tight", on ? "italic text-gold-300" : "text-ivory/90")}>{n.label}</span>
                      </span>
                      <ArrowRight className="h-5 w-5 text-ivory/40" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-10">
            <Link href="/register" onClick={() => setOpen(false)} className="mk-gold inline-flex h-[52px] items-center justify-center gap-2 rounded-full text-base font-semibold text-noir-950">Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/login" onClick={() => setOpen(false)} className="inline-flex h-[52px] items-center justify-center rounded-full border border-ivory/20 text-base font-medium text-ivory/90">Sign in</Link>
            <p className="pt-3 text-center text-xs uppercase tracking-[0.24em] text-ivory/40">14-day free trial · No card required</p>
          </div>
        </div>
      </div>
    </>
  );
}
