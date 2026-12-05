"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";
import { CurrencySelect, CurrencySwitcher } from "./currency";
import { AboutPanel, FeaturesPanel, MENUS, MobileMenuLinks, PricingPanel, ResourcesPanel, SolutionsPanel, type MenuId } from "./MegaMenu";
import { Wordmark, btnPrimary, btnSecondary } from "./parts";
import type { PricingPlan } from "./plans";

/** Hover intent: a short wait before opening, a slightly longer one before closing so the pointer can reach the panel. */
const OPEN_DELAY = 90, CLOSE_DELAY = 220;
/** Width of each dropdown panel; Features spans the full bar. */
const PANEL_WIDTH: Record<MenuId, string> = { features: "w-full", solutions: "w-[min(1060px,calc(100vw-2rem))]", pricing: "w-[min(920px,calc(100vw-2rem))]", resources: "w-[min(900px,calc(100vw-2rem))]", about: "w-[400px]" };

/**
 * Fixed site header: plain over the top of the page, white with a hairline after scrolling or while a menu is open.
 * Desktop: dropdown panels on hover, click or keyboard. Small screens: a full-screen menu with accordions.
 */
export function Header({ plans = [] }: { plans?: PricingPlan[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [panel, setPanel] = useState<MenuId | null>(null);
  const [acc, setAcc] = useState<MenuId | null>(null);
  const barRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const triggers = useRef<Partial<Record<MenuId, HTMLAnchorElement | null>>>({});
  /** True when the last press on a menu link came from a finger or pen (no hover available). */
  const touch = useRef(false);
  const timer = useRef(0);
  /** True when the open panel was opened by click or keyboard, so a second click closes it. */
  const pinned = useRef(false);

  const cancel = () => window.clearTimeout(timer.current);
  const closePanel = useCallback(() => { window.clearTimeout(timer.current); pinned.current = false; setPanel(null); }, []);
  const hoverOpen = (id: MenuId) => { cancel(); timer.current = window.setTimeout(() => setPanel(id), panel ? 0 : OPEN_DELAY); };
  const hoverClose = () => { cancel(); if (!pinned.current) timer.current = window.setTimeout(() => setPanel(null), CLOSE_DELAY); };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close on navigation and when the viewport crosses the desktop breakpoint.
  useEffect(() => { setOpen(false); setAcc(null); closePanel(); }, [pathname, closePanel]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => { if (mq.matches) setOpen(false); else closePanel(); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [closePanel]);

  // While a panel is open: Escape closes it and returns focus to its trigger; a press outside the header closes it.
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { const t = triggers.current[panel]; closePanel(); t?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!barRef.current?.contains(e.target as Node)) closePanel(); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [panel, closePanel]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Mobile menu: lock page scroll, close on Escape, keep Tab inside the header bar + menu.
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const focusables = () => [barRef.current, menuRef.current].flatMap((root) =>
      root ? Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), select")).filter((el) => el.offsetParent !== null && !el.closest("[inert]")) : []);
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
  const menuOn = (id: MenuId) => (id === "resources" ? isOn("/guides") || isOn("/glossary") : id === "about" ? isOn("/about") || isOn("/terms") || isOn("/privacy") : isOn(MENUS.find((m) => m.id === id)!.href));
  // The home page opens on a navy hero: until the visitor scrolls or opens a menu, the bar is transparent with white text.
  const onDark = pathname === "/" && !scrolled && !open && !panel;

  const onTrigger = (id: MenuId, e: React.MouseEvent) => {
    cancel();
    if (panel === id && pinned.current) { closePanel(); return; }
    pinned.current = true;
    setPanel(id);
    // Keyboard activation (no pointer): move focus into the panel so Tab continues from its first link.
    if (e.detail === 0) window.setTimeout(() => document.getElementById(`menu-${id}`)?.querySelector<HTMLElement>("a[href]")?.focus(), 60);
  };
  const linkCls = (on: boolean) => cn("rounded-full px-2 py-2 text-[13px] font-medium transition-colors xl:px-2.5 xl:text-[14px]", onDark ? (on ? "text-white" : "text-white/70 hover:text-white") : on ? "text-brand-700" : "text-muted hover:text-ink");
  const panelBody = (id: MenuId) =>
    id === "features" ? <FeaturesPanel onNavigate={closePanel} /> : id === "solutions" ? <SolutionsPanel onNavigate={closePanel} />
      : id === "pricing" ? <PricingPanel plans={plans} onNavigate={closePanel} /> : id === "resources" ? <ResourcesPanel onNavigate={closePanel} /> : <AboutPanel onNavigate={closePanel} />;

  return (
    <>
      {/* Dim the page below the bar while a panel is open. */}
      <div aria-hidden className={cn("fixed inset-0 z-40 hidden bg-noir-950/35 backdrop-blur-[2px] transition-opacity duration-200 lg:block", panel ? "opacity-100" : "pointer-events-none opacity-0")} />

      <header ref={barRef} data-scrolled={scrolled ? "" : undefined} data-tone={onDark ? "dark" : "light"}
        onBlur={(e) => { if (panel && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) closePanel(); }}
        className={cn("fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200",
          open || panel ? "border-line bg-white" : scrolled ? "border-line bg-white/95 backdrop-blur-sm" : "border-transparent bg-transparent")}>
        {/* Three columns on desktop: equal flexible sides keep the nav centred, and the grid stops it overlapping either side. */}
        <div className={cn("relative mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-5 sm:px-8 lg:grid lg:h-[72px] lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] lg:gap-4", onDark && "mk-dark")}>
          <Link href="/" aria-label="NexHR home" className="-ml-1 flex min-h-11 shrink-0 items-center justify-self-start rounded-md px-1" onClick={() => setOpen(false)}><Wordmark onDark={onDark} /></Link>

          <nav aria-label="Main" className="hidden items-center lg:flex">
            <Link href="/" aria-current={isOn("/") ? "page" : undefined} className={linkCls(isOn("/"))}>Home</Link>
            {MENUS.map((m) => {
              const active = panel === m.id;
              return (
                // A real link: hovering shows the panel, clicking goes to the page itself.
                // On a touch screen (no hover) the first tap opens the panel and the second tap follows the link.
                // Keyboard: Enter follows the link, Arrow Down opens the panel and moves into it.
                <Link key={m.id} href={m.href} ref={(el) => { triggers.current[m.id] = el; }} data-menu={m.id} aria-expanded={active} aria-controls={`menu-${m.id}`} aria-current={menuOn(m.id) ? "page" : undefined}
                  onPointerDown={(e) => { touch.current = e.pointerType !== "mouse"; }}
                  onClick={(e) => { if (touch.current && panel !== m.id) { e.preventDefault(); onTrigger(m.id, e); } else closePanel(); }}
                  onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); touch.current = false; cancel(); pinned.current = true; setPanel(m.id); window.setTimeout(() => document.getElementById(`menu-${m.id}`)?.querySelector<HTMLElement>("a[href]")?.focus(), 60); } }}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverOpen(m.id); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") hoverClose(); }}
                  className={cn(linkCls(menuOn(m.id)), "inline-flex items-center gap-0.5 xl:gap-1", active && "bg-brand-50 !text-brand-700")}>
                  {m.label}<ChevronDown className={cn("h-3.5 w-3.5 opacity-60 transition-transform duration-200", active && "rotate-180")} aria-hidden />
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-1 justify-self-end lg:flex xl:gap-1.5">
            <CurrencySwitcher tone={onDark ? "dark" : "light"} />
            <Link href="/login" className={cn("rounded-md px-2 py-2 text-[13px] font-medium transition-colors xl:px-2.5 xl:text-[14px]", onDark ? "text-white/75 hover:text-white" : "text-muted hover:text-ink")}>Sign in</Link>
            <Link href="/register" className={cn(btnPrimary, "h-9 px-3 text-[13px] xl:text-[14px]")}>Start free trial</Link>
          </div>

          <button ref={toggleRef} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"}
            className={cn("relative -mr-1 grid h-11 w-11 place-items-center rounded-lg border transition-colors lg:hidden", onDark ? "border-white/25 text-white" : "border-line bg-white text-ink")}>
            <span aria-hidden className={cn("absolute h-[1.5px] w-[18px] bg-current transition-transform duration-200", open ? "rotate-45" : "-translate-y-[4px]")} />
            <span aria-hidden className={cn("absolute h-[1.5px] w-[18px] bg-current transition-transform duration-200", open ? "-rotate-45" : "translate-y-[4px]")} />
          </button>
        </div>

        {/* Dropdown panels: always light, attached to the bar. All are in the DOM so they can animate; closed ones are inert. */}
        <div className="pointer-events-none absolute inset-x-0 top-full hidden justify-center lg:flex">
          {MENUS.map((m) => {
            const active = panel === m.id;
            return (
              <div key={m.id} id={`menu-${m.id}`} role="region" aria-label={`${m.label} menu`} data-open={active ? "" : undefined} inert={!active}
                onPointerEnter={cancel} onPointerLeave={(e) => { if (e.pointerType === "mouse") hoverClose(); }}
                className={cn("mk-panel absolute top-0 max-h-[calc(100dvh-88px)] overflow-y-auto overscroll-contain border border-t-0 border-line bg-white text-ink shadow-[0_40px_80px_-30px_rgba(14,18,48,.45),0_8px_20px_-12px_rgba(14,18,48,.2)]",
                  PANEL_WIDTH[m.id], m.id === "features" ? "rounded-b-[28px] border-x-0" : "rounded-b-3xl")}>
                {panelBody(m.id)}
              </div>
            );
          })}
        </div>
      </header>

      <div id="mobile-menu" ref={menuRef} role="dialog" aria-modal="true" aria-label="Site menu" inert={!open} aria-hidden={!open}
        className={cn("fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-white transition-[opacity,visibility] duration-200 lg:hidden", open ? "visible opacity-100" : "invisible opacity-0")}>
        <div className="flex min-h-full flex-col px-5 pb-8 pt-20 sm:px-8">
          <nav aria-label="Mobile">
            <ul>
              <li className="border-b border-line">
                <Link href="/" onClick={() => setOpen(false)} aria-current={isOn("/") ? "page" : undefined} className={cn("flex min-h-[56px] items-center justify-between gap-4 font-display text-[19px] font-semibold tracking-tight", isOn("/") ? "text-brand-700" : "text-ink")}>
                  Home<ChevronRight className="h-5 w-5 text-muted" aria-hidden />
                </Link>
              </li>
              {MENUS.map((m) => {
                const expanded = acc === m.id;
                return (
                  <li key={m.id} className="border-b border-line">
                    <button type="button" data-acc={m.id} aria-expanded={expanded} aria-controls={`acc-${m.id}`} onClick={() => setAcc(expanded ? null : m.id)}
                      className={cn("flex min-h-[56px] w-full items-center justify-between gap-4 text-left font-display text-[19px] font-semibold tracking-tight", menuOn(m.id) || expanded ? "text-brand-700" : "text-ink")}>
                      {m.label}<ChevronDown className={cn("h-5 w-5 text-muted transition-transform duration-300", expanded && "rotate-180")} aria-hidden />
                    </button>
                    <div id={`acc-${m.id}`} className="mk-acc" data-open={expanded ? "" : undefined} inert={!expanded}>
                      <div><div className="pb-3"><MobileMenuLinks id={m.id} plans={plans} onNavigate={() => setOpen(false)} /></div></div>
                    </div>
                  </li>
                );
              })}
              <li className="border-b border-line">
                <Link href="/contact" onClick={() => setOpen(false)} aria-current={isOn("/contact") ? "page" : undefined} className={cn("flex min-h-[56px] items-center justify-between gap-4 font-display text-[19px] font-semibold tracking-tight", isOn("/contact") ? "text-brand-700" : "text-ink")}>
                  Contact<ChevronRight className="h-5 w-5 text-muted" aria-hidden />
                </Link>
              </li>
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
