"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import type { NavGroup } from "@/lib/nav";
import { cn } from "@/lib/format";

export function Sidebar({ groups, companyName, logoUrl }: { groups: NavGroup[]; companyName: string; logoUrl: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));
  // Longest matching prefix wins so /people/org-chart doesn't also highlight /people
  const active = hrefs.filter((h) => pathname === h || pathname.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];
  return (
    <>
      <button type="button" aria-label="Open menu" onClick={() => setOpen(true)} className="no-print fixed left-3 top-3 z-30 grid h-9 w-9 place-items-center rounded-lg border border-line bg-white text-ink shadow-sm lg:hidden">
        <Icons.Menu className="h-5 w-5" />
      </button>
      {open && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={cn("no-print fixed inset-y-0 left-0 z-50 flex w-60 flex-col bg-noir-900 bg-[radial-gradient(120%_60%_at_0%_0%,rgba(15,143,99,0.22),transparent_60%)] transition-transform lg:static lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <Link href="/dashboard" className="flex h-14 shrink-0 items-center gap-2.5 border-b border-white/10 px-4">
          {logoUrl ? <img src={logoUrl} alt="" className="h-8 w-8 rounded-lg object-contain" /> : (
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 font-display text-base font-semibold text-noir-900">{companyName.slice(0, 1).toUpperCase()}</span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ivory">{companyName}</span>
            <span className="block text-[10px] uppercase leading-tight tracking-[0.18em] text-gold-400/80">NexHR</span>
          </span>
        </Link>
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 [scrollbar-color:rgba(255,255,255,0.15)_transparent]">
          {groups.map((g, gi) => (
            <div key={gi} className="mb-3">
              {g.title && <div className="px-2.5 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-400/60">{g.title}</div>}
              {g.items.map((i) => {
                const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[i.icon] ?? Icons.Circle;
                const on = active === i.href;
                return (
                  <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
                    className={cn("mb-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium", on ? "bg-white/[0.08] text-ivory shadow-[inset_2px_0_0_0_var(--color-gold-400)]" : "text-ivory/60 hover:bg-white/[0.05] hover:text-ivory")}>
                    <Icon className={cn("h-[18px] w-[18px] shrink-0", on ? "text-gold-300" : "text-ivory/40")} />
                    {i.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
