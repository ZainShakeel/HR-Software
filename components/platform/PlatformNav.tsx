"use client";
import { Logo } from "@/components/Logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, CreditCard, Layers, LayoutDashboard, Menu, Megaphone, MessageSquareQuote, MessagesSquare, ServerCog, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/format";

const ITEMS = [
  { href: "/platform", label: "Dashboard", icon: LayoutDashboard },
  { href: "/platform/signups", label: "Sign-ups", icon: UserPlus },
  { href: "/platform/leads", label: "Chat leads", icon: MessagesSquare },
  { href: "/platform/companies", label: "Companies", icon: Building2 },
  { href: "/platform/plans", label: "Plans", icon: Layers },
  { href: "/platform/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/platform/offers", label: "Offers", icon: Megaphone },
  { href: "/platform/reviews", label: "Reviews", icon: MessageSquareQuote },
  { href: "/platform/system", label: "System", icon: ServerCog },
];

/** Dark-green sidebar of the platform console (drawer on small screens). */
export function PlatformNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const active = ITEMS.map((i) => i.href).filter((h) => pathname === h || pathname.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];
  return (
    <>
      <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}
        className="no-print fixed left-3 top-2.5 z-30 grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-ink shadow-sm lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside className={cn("no-print fixed inset-y-0 left-0 z-50 flex w-60 flex-col overflow-hidden bg-gradient-to-b from-noir-900 to-noir-950 text-white transition-transform lg:static lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full max-lg:pointer-events-none")}>
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
          {/* Logo with the label under it, so the two can never collide in the 240px drawer */}
          <Link href="/platform" className="flex min-w-0 flex-col items-start gap-0.5">
            <Logo size={19} onDark />
            <span className="pl-0.5 text-[9.5px] font-semibold uppercase leading-none tracking-[0.2em] text-white/50">Admin console</span>
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-md p-1 text-white/60 hover:bg-white/10 lg:hidden"><X className="h-4 w-4" /></button>
        </div>
        <nav aria-label="Platform" className="flex-1 overflow-y-auto px-2.5 py-4">
          {ITEMS.map((i) => {
            const on = active === i.href;
            return (
              <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
                className={cn("mb-1 flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13.5px] font-medium transition-colors", on ? "bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-[0_10px_24px_-12px_rgb(56_72_224/0.95)]" : "text-white/70 hover:bg-white/[0.07] hover:text-white")}>
                <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg", on ? "bg-white/20" : "bg-white/[0.07]")}><i.icon className={cn("h-4 w-4", on ? "text-white" : "text-brand-200")} /></span>
                {i.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 px-4 py-3 text-[11px] leading-snug text-white/45">
          Super-admin area. Actions here affect customer workspaces and are audited.
        </div>
      </aside>
    </>
  );
}
