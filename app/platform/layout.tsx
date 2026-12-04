import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requirePlatform } from "@/lib/session";
import { Avatar } from "@/components/ui";
import { Toaster } from "@/components/ui/client";
import { PlatformNav } from "@/components/platform/PlatformNav";
import { logout } from "@/app/(auth)/actions";
import { CurrencySwitch } from "@/components/shell/CurrencySwitch";
import { savedDisplayCurrency } from "@/lib/display-currency";
import { userAvatarUrl } from "@/lib/avatar";

export const metadata: Metadata = { title: { default: "Platform console", template: "%s · NexHR Platform" }, robots: { index: false, follow: false } };

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const s = await requirePlatform();
  return (
    <Toaster>
      <div className="flex h-dvh overflow-hidden">
        <PlatformNav sections={s.sections} owner={s.owner} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print flex h-14 shrink-0 items-center justify-end gap-3 border-b border-line bg-white px-4 pl-14 lg:pl-4">
            <span className={`mr-auto hidden rounded-full px-3 py-1 text-xs font-medium sm:inline ${s.owner ? "bg-brand-50 text-brand-800" : "bg-violet-50 text-violet-800"}`}>{s.owner ? "Super admin" : "Admin"}</span>
            <CurrencySwitch base="USD" current={await savedDisplayCurrency()} />
            <Link href="/" className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-muted hover:bg-canvas hover:text-ink sm:inline-flex">
              <ExternalLink className="h-4 w-4" />Public site
            </Link>
            <Link href="/platform/account" title="My account" className="flex min-w-0 items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-canvas">
              <Avatar name={s.name} src={await userAvatarUrl(s.userId)} size={32} />
              <span className="hidden min-w-0 text-left sm:block">
                <span className="block max-w-[160px] truncate text-[13px] font-semibold leading-tight text-ink">{s.name}</span>
                <span className="block max-w-[160px] truncate text-[11px] leading-tight text-muted">{s.email}</span>
              </span>
            </Link>
            <form action={logout}>
              <button type="submit" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[13px] font-medium text-ink hover:bg-canvas">
                <LogOut className="h-4 w-4 text-muted" /><span className="sr-only sm:not-sr-only">Sign out</span>
              </button>
            </form>
          </header>
          <main className="app-bg flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</div>
          </main>
        </div>
      </div>
    </Toaster>
  );
}
