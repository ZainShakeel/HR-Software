"use client";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/format";
import { btnPrimary, btnSecondary } from "./parts";
import { recommendedIndex, type PricingPlan } from "./plans";

const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const savingOf = (p: PricingPlan) => (p.priceMonthly > 0 && p.priceYearly > 0 ? Math.max(0, p.priceMonthly * 12 - p.priceYearly) : 0);
const savingPct = (p: PricingPlan) => (savingOf(p) > 0 ? Math.round((savingOf(p) / (p.priceMonthly * 12)) * 100) : 0);

/** Plan cards with a monthly / yearly switch. All prices come from the Plan table. */
export function PricingCards({ plans, compact = false }: { plans: PricingPlan[]; compact?: boolean }) {
  const hasYearly = plans.some((p) => p.priceYearly > 0);
  const [yearly, setYearly] = useState(false);
  const best = plans.reduce((a, p) => Math.max(a, savingPct(p)), 0);
  const rec = recommendedIndex(plans.length);

  return (
    <div>
      {hasYearly && (
        <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <div role="group" aria-label="Billing period" className="relative inline-grid grid-cols-2 rounded-lg border border-line bg-canvas p-1">
            <span aria-hidden className={cn("absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-md border border-line bg-white shadow-card transition-transform duration-200", yearly && "translate-x-full")} />
            {[{ y: false, label: "Monthly" }, { y: true, label: "Yearly" }].map((o) => (
              <button key={o.label} type="button" aria-pressed={yearly === o.y} onClick={() => setYearly(o.y)}
                className={cn("relative h-10 min-w-[104px] rounded-md px-5 text-[14px] font-semibold transition-colors", yearly === o.y ? "text-ink" : "text-muted hover:text-ink")}>
                {o.label}
              </button>
            ))}
          </div>
          {best > 0 && <p className="text-[14px] text-muted">Pay yearly and <span className="font-semibold text-brand-700">save up to {best}%</span>.</p>}
        </div>
      )}

      <div className={cn("grid gap-4", plans.length === 1 && "max-w-md", plans.length === 2 && "max-w-3xl md:grid-cols-2", plans.length === 3 && "lg:grid-cols-3", plans.length >= 4 && "sm:grid-cols-2 xl:grid-cols-4")}>
        {plans.map((p, i) => {
          const useYearly = yearly && p.priceYearly > 0;
          const price = useYearly ? p.priceYearly : p.priceMonthly;
          const free = p.priceMonthly <= 0 && p.priceYearly <= 0;
          const featured = i === rec;
          const features = compact ? p.features.slice(0, 4) : p.features;
          return (
            <article key={p.code} data-plan={p.code}
              className={cn("relative flex flex-col rounded-xl border bg-white p-6", featured ? "border-brand-600 ring-1 ring-brand-600" : "border-line")}>
              <div className="flex min-h-7 items-center justify-between gap-3">
                <h3 className="font-display text-[19px] font-bold tracking-tight text-ink">{p.name}</h3>
                {featured && <span className="rounded-md bg-brand-600 px-2 py-1 text-[11px] font-semibold text-white">Recommended</span>}
              </div>
              {p.description && <p className={cn("mt-1.5 text-[14px] leading-relaxed text-muted", plans.length >= 3 && "lg:min-h-[46px]")}>{p.description}</p>}
              <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5" data-testid="plan-price">
                {free ? <span className="font-display text-[36px] font-bold leading-none tracking-tight text-ink">Free</span> : (
                  <>
                    <span className="text-[13px] font-semibold text-muted">{p.currency}</span>
                    <span key={String(useYearly)} className="mk-fade-in font-display text-[36px] font-bold leading-none tracking-tight text-ink tabular-nums">{fmt(price)}</span>
                    <span className="text-[14px] text-muted">/ {useYearly ? "year" : "month"}</span>
                  </>
                )}
              </p>
              <p className="mt-2 min-h-5 text-[13px] font-medium text-brand-700">
                {useYearly && savingOf(p) > 0 ? `Save ${p.currency} ${fmt(savingOf(p))} a year (${savingPct(p)}%)` : yearly && !free && p.priceYearly <= 0 ? "Billed monthly" : !yearly && savingPct(p) > 0 ? <span className="font-normal text-muted">or save {savingPct(p)}% with yearly billing</span> : ""}
              </p>
              <Link href={`/register?plan=${encodeURIComponent(p.code)}`} className={cn(featured ? btnPrimary : btnSecondary, "mt-5")}>
                Start free trial<span className="sr-only"> on the {p.name} plan</span>
              </Link>
              <p className="mt-6 border-t border-line pt-5 text-[14px] text-ink">Up to <span className="font-semibold tabular-nums">{fmt(p.maxEmployees)}</span> employees</p>
              <ul className="mt-4 flex-1 space-y-2.5 text-[14px] leading-snug text-ink">
                {features.map((f) => (
                  <li key={f} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{f}</li>
                ))}
                {compact && p.features.length > features.length && <li className="pl-[26px] text-muted">and {p.features.length - features.length} more</li>}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
