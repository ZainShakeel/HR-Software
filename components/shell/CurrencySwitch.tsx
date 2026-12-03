"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { CURRENCIES } from "@/lib/currency";
import { setDisplayCurrency } from "@/lib/display-currency-action";

/**
 * Header control: view amounts in another currency. `base` is the real currency of this panel
 * (the company's currency, or USD in the platform console); choosing it switches conversion off.
 */
export function CurrencySwitch({ base, current }: { base: string; current: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const value = current && current !== base ? current : "";
  return (
    <label className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white pl-2.5 text-[13px] text-ink focus-within:border-brand-500" title="Show amounts in another currency (approximate conversion)">
      <Globe className="h-4 w-4 shrink-0 text-muted" aria-hidden />
      <span className="sr-only">Display currency</span>
      <select value={value} disabled={pending} aria-label="Display currency"
        onChange={(e) => { const code = e.target.value; start(async () => { await setDisplayCurrency(code); router.refresh(); }); }}
        className="h-full cursor-pointer rounded-lg bg-transparent pr-1.5 font-medium focus:outline-none disabled:opacity-60">
        <option value="">{base}</option>
        {CURRENCIES.filter((c) => c.code !== base).map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
      </select>
    </label>
  );
}
