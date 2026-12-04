"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Tag } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { cn } from "@/lib/format";
import { CurrencyNote, useCurrency } from "./currency";
import { btnPrimary, btnSecondary } from "./parts";
import { discounted, endsLabel, recommendedIndex, type PlanDiscount, type PricingPlan } from "./plans";

const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const savingOf = (p: PricingPlan) => (p.priceMonthly > 0 && p.priceYearly > 0 ? Math.max(0, p.priceMonthly * 12 - p.priceYearly) : 0);
const savingPct = (p: PricingPlan) => (savingOf(p) > 0 ? Math.round((savingOf(p) / (p.priceMonthly * 12)) * 100) : 0);

/** Plan cards with a monthly / yearly switch. Prices come from the Plan table in USD and are shown in the visitor's currency. */
export function PricingCards({ plans, compact = false, discount = null }: { plans: PricingPlan[]; compact?: boolean; discount?: PlanDiscount | null }) {
  const hasYearly = plans.some((p) => p.priceYearly > 0);
  const [yearly, setYearly] = useState(false);
  const best = plans.reduce((a, p) => Math.max(a, savingPct(p)), 0);
  const rec = recommendedIndex(plans.length);
  const { format, convert, code } = useCurrency();
  // The saving is worked out from the displayed (rounded) prices so the numbers on the card add up.
  const shownSaving = (p: PricingPlan) => formatCurrency(Math.max(0, convert(p.priceMonthly) * 12 - convert(p.priceYearly)), code);

  return (
    <div>
      {hasYearly && (
        <div className="mb-10 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div role="group" aria-label="Billing period" className="relative inline-grid grid-cols-2 rounded-full bg-white p-1 ring-1 ring-line">
            <span aria-hidden className={cn("absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-full bg-noir-900 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]", yearly && "translate-x-full")} />
            {[{ y: false, label: "Monthly" }, { y: true, label: "Yearly" }].map((o) => (
              <button key={o.label} type="button" aria-pressed={yearly === o.y} onClick={() => setYearly(o.y)}
                className={cn("relative h-10 min-w-[112px] rounded-full px-6 text-[14px] font-semibold transition-colors duration-300", yearly === o.y ? "text-white" : "text-muted hover:text-ink")}>
                {o.label}
              </button>
            ))}
          </div>
          {best > 0 && <p className="text-[14px] text-muted">Pay yearly and <span className="font-semibold text-brand-700">save up to {best}%</span>.</p>}
        </div>
      )}
      <CurrencyNote className="-mt-4 mb-8" />
      {discount && (
        <p data-testid="plan-discount" className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl bg-brand-600 px-5 py-3.5 text-[15px] text-white shadow-[0_18px_40px_-22px_rgb(56_72_224/0.9)]">
          <span className="inline-flex items-center gap-2 font-semibold"><Tag className="h-4 w-4" aria-hidden />{discount.label}:</span>
          <span><span className="font-bold">{discount.percent}% off</span> any plan{endsLabel(discount) && <> when you buy by {endsLabel(discount)}</>}. Prices below already include it.</span>
        </p>
      )}

      <div className={cn("grid gap-4 lg:gap-5", plans.length === 1 && "max-w-md", plans.length === 2 && "max-w-3xl md:grid-cols-2", plans.length === 3 && "lg:grid-cols-3", plans.length >= 4 && "sm:grid-cols-2 xl:grid-cols-4")}>
        {plans.map((p, i) => {
          const useYearly = yearly && p.priceYearly > 0;
          const price = useYearly ? p.priceYearly : p.priceMonthly;
          const free = p.priceMonthly <= 0 && p.priceYearly <= 0;
          const featured = i === rec;
          const features = compact ? p.features.slice(0, 4) : p.features;
          return (
            <article key={p.code} data-plan={p.code}
              className={cn("mk-lift relative flex flex-col rounded-3xl p-6 sm:p-8", featured ? "mk-dark mk-navy overflow-hidden shadow-[0_36px_80px_-34px_rgba(56,72,224,.8)]" : "mk-shadow bg-white ring-1 ring-line/70")}>
              <div className="flex min-h-7 items-center justify-between gap-3">
                <h3 className={cn("font-display text-[19px] font-bold tracking-tight", featured ? "text-white" : "text-ink")}>{p.name}</h3>
                {discount && !free && !featured && <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">{discount.percent}% off</span>}
                {featured && <span className="rounded-full bg-brand-500/30 px-3 py-1 text-[11px] font-semibold text-brand-100 ring-1 ring-brand-300/40">Recommended</span>}
              </div>
              {p.description && <p className={cn("mt-1.5 text-[14px] leading-relaxed", featured ? "text-white/70" : "text-muted", plans.length >= 3 && "lg:min-h-[46px]")}>{p.description}</p>}
              <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5" data-testid="plan-price">
                {free ? <span className={cn("font-display text-[40px] font-bold leading-none tracking-tight", featured ? "text-white" : "text-ink")}>Free</span> : (
                  <>
                    {discount && <span className={cn("w-full text-[15px] tabular-nums line-through", featured ? "text-white/50" : "text-muted")}><span className="sr-only">Was </span>{format(price)}</span>}
                    <span key={String(useYearly)} className={cn("mk-fade-in font-display text-[44px] font-light leading-none tracking-[-0.03em] tabular-nums", featured ? "text-white" : "text-ink")}>{format(discounted(price, discount))}</span>
                    <span className={cn("text-[14px]", featured ? "text-white/60" : "text-muted")}>/ {useYearly ? "year" : "month"}</span>
                  </>
                )}
              </p>
              <p className={cn("mt-2 min-h-5 text-[13px] font-medium", featured ? "text-brand-300" : "text-brand-700")}>
                {useYearly && savingOf(p) > 0 ? `Save ${shownSaving(p)} a year (${savingPct(p)}%)` : yearly && !free && p.priceYearly <= 0 ? "Billed monthly" : !yearly && savingPct(p) > 0 ? <span className={cn("font-normal", featured ? "text-white/60" : "text-muted")}>or save {savingPct(p)}% with yearly billing</span> : ""}
              </p>
              <Link href={`/register?plan=${encodeURIComponent(p.code)}`} className={cn(featured ? btnPrimary : btnSecondary, featured && "mk-cta-glow hover:bg-brand-500", "mt-5")}>
                Start free trial<span className="sr-only"> on the {p.name} plan</span>
              </Link>
              <p className={cn("mt-6 border-t pt-5 text-[14px]", featured ? "border-white/10 text-white" : "border-line text-ink")}>Up to <span className="font-semibold tabular-nums">{fmt(p.maxEmployees)}</span> employees</p>
              <ul className={cn("mt-4 flex-1 space-y-2.5 text-[14px] leading-snug", featured ? "text-white/85" : "text-ink")}>
                {features.map((f) => (
                  <li key={f} className="flex gap-2.5"><Check className={cn("mt-0.5 h-4 w-4 shrink-0", featured ? "text-brand-300" : "text-brand-600")} aria-hidden />{f}</li>
                ))}
                {compact && p.features.length > features.length && <li className={cn("pl-[26px]", featured ? "text-white/60" : "text-muted")}>and {p.features.length - features.length} more</li>}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
