"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/format";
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
        <div data-reveal className="mb-10 flex flex-col items-center gap-3 sm:mb-12">
          <div role="group" aria-label="Billing period" className="relative inline-grid grid-cols-2 rounded-full border border-ivory/15 bg-ivory/[0.04] p-1">
            <span aria-hidden className={cn("mk-gold absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-full transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", yearly && "translate-x-full")} />
            {[{ y: false, label: "Monthly" }, { y: true, label: "Yearly" }].map((o) => (
              <button key={o.label} type="button" aria-pressed={yearly === o.y} onClick={() => setYearly(o.y)}
                className={cn("relative h-11 min-w-[120px] rounded-full px-6 text-[14px] font-semibold transition-colors duration-300", yearly === o.y ? "text-noir-950" : "text-ivory/70 hover:text-ivory")}>
                {o.label}
              </button>
            ))}
          </div>
          {best > 0 && <p className="text-[13px] text-ivory/55">Pay yearly and <span className="text-gold-200">save up to {best}%</span>.</p>}
        </div>
      )}

      <div className={cn("mx-auto grid gap-5", plans.length === 1 && "max-w-md", plans.length === 2 && "max-w-3xl md:grid-cols-2", plans.length === 3 && "lg:grid-cols-3", plans.length >= 4 && "sm:grid-cols-2 xl:grid-cols-4")}>
        {plans.map((p, i) => {
          const useYearly = yearly && p.priceYearly > 0;
          const price = useYearly ? p.priceYearly : p.priceMonthly;
          const free = p.priceMonthly <= 0 && p.priceYearly <= 0;
          const featured = i === rec;
          const features = compact ? p.features.slice(0, 4) : p.features;
          return (
            <article key={p.code} data-reveal data-glow data-plan={p.code} style={{ "--d": `${i * 80}ms` } as React.CSSProperties}
              className={cn("mk-lift relative flex flex-col rounded-[28px] p-6 sm:p-7", featured ? "border border-gold-400/50 bg-gradient-to-b from-gold-400/[0.12] to-ivory/[0.03] shadow-[0_30px_80px_-40px_rgba(212,182,118,.5)]" : "mk-glass hover:border-ivory/25")}>
              <div className="flex min-h-7 items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-light tracking-tight text-ivory/90">{p.name}</h3>
                {featured && <span className="rounded-full border border-gold-400/50 bg-gold-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-200">Recommended</span>}
              </div>
              {p.description && <p className={cn("mt-2 text-[14px] leading-relaxed text-ivory/55", plans.length >= 3 && "lg:min-h-[46px]")}>{p.description}</p>}
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2" data-testid="plan-price">
                {free ? <span className="font-display text-[44px] font-light leading-none tracking-tight text-ivory">Free</span> : (
                  <>
                    <span className="text-xs font-medium tracking-widest text-gold-300">{p.currency}</span>
                    <span key={String(useYearly)} className="mk-fade-in font-display text-[44px] font-light leading-none tracking-tight text-ivory tabular-nums">{fmt(price)}</span>
                    <span className="basis-full pt-2 text-[13px] text-ivory/50">per {useYearly ? "year" : "month"}</span>
                  </>
                )}
              </p>
              <p className="mt-1 min-h-5 text-[13px] text-gold-200/90">
                {useYearly && savingOf(p) > 0 ? `Save ${p.currency} ${fmt(savingOf(p))} a year (${savingPct(p)}%)` : yearly && !free && p.priceYearly <= 0 ? "Billed monthly" : !yearly && savingPct(p) > 0 ? <span className="text-ivory/40">or save {savingPct(p)}% with yearly billing</span> : ""}
              </p>
              <p className="mt-5 border-y border-ivory/10 py-3 text-[14px] text-ivory/80">Up to <span className="font-semibold text-ivory tabular-nums">{fmt(p.maxEmployees)}</span> employees</p>
              <ul className="mt-5 flex-1 space-y-3 text-[14px] leading-snug text-ivory/75">
                {features.map((f) => (
                  <li key={f} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden />{f}</li>
                ))}
                {compact && p.features.length > features.length && <li className="pl-[26px] text-ivory/45">and {p.features.length - features.length} more</li>}
              </ul>
              <Link href={`/register?plan=${encodeURIComponent(p.code)}`}
                className={cn("group mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors duration-300", featured ? "mk-gold text-noir-950" : "border border-ivory/20 text-ivory/90 hover:border-gold-400/60 hover:bg-ivory/5 hover:text-gold-200")}>
                Start free trial<span className="sr-only"> on the {p.name} plan</span><ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
