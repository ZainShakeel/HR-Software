"use client";
import { Logo, LogoMark } from "@/components/Logo";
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
      <aside className={cn("no-print fixed inset-y-0 left-0 z-50 flex w-60 flex-col overflow-hidden bg-gradient-to-b from-noir-900 to-noir-950 transition-transform lg:static lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full max-lg:pointer-events-none")}>
        <Link href="/dashboard" className="flex h-14 shrink-0 items-center gap-2.5 border-b border-white/10 px-4">
          {logoUrl ? <img src={logoUrl} alt="" className="h-8 w-8 rounded-lg object-contain" /> : (
            <LogoMark size={32} />
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-white">{companyName}</span>
            <span className="block text-[11px] leading-tight text-white/50">NexHR</span>
          </span>
        </Link>
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 [scrollbar-color:rgba(255,255,255,0.18)_transparent]">
          {groups.map((g, gi) => (
            <div key={gi} className="mb-3">
              {g.title && <div className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/40">{g.title}</div>}
              {g.items.map((i) => {
                const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[i.icon] ?? Icons.Circle;
                const on = active === i.href;
                return (
                  <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined}
                    className={cn("mb-1 flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[13.5px] font-medium transition-colors", on ? "bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-[0_10px_24px_-12px_rgb(56_72_224/0.95)]" : "text-white/70 hover:bg-white/[0.07] hover:text-white")}>
                    <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg", on ? "bg-white/20" : "bg-white/[0.07]")}><Icon className={cn("h-4 w-4", on ? "text-white" : "text-brand-200")} /></span>
                    {i.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="mx-3 mb-3 shrink-0 rounded-2xl bg-white/[0.06] p-3.5 ring-1 ring-white/10">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-500/30 text-brand-100"><Icons.LifeBuoy className="h-4 w-4" /></span>
            <div className="min-w-0"><div className="text-[13px] font-semibold text-white">Need help?</div><div className="text-[11px] leading-tight text-white/55">Ask your HR team</div></div>
          </div>
          <Link href="/helpdesk" className="mt-3 flex h-8 items-center justify-center rounded-lg bg-brand-500 text-[12.5px] font-semibold text-white hover:bg-brand-400">Open helpdesk</Link>
        </div>
        <div className="flex shrink-0 items-center gap-2 border-t border-white/10 px-4 py-3 text-[11px] text-white/40">
          Powered by <Logo size={18} onDark />
        </div>
      </aside>
    </>
  );
}
