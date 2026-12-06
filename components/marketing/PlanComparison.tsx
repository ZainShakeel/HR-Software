import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/format";
import { Money } from "./currency";
import { btnPrimary, btnSecondary } from "./parts";
import { discounted, recommendedIndex, type PlanDiscount, type PricingPlan } from "./plans";

const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
const INHERIT = /^everything in (.+)$/i;
/** "Up to N employees" repeats the employee limit row, so it is left out of the feature rows. */
const LIMIT = /^up to [\d,.\s]+ employees$/i;

/** Expands "Everything in <plan>" entries so each plan lists every feature it includes. */
function resolveFeatures(plans: PricingPlan[]): { rows: string[]; has: Map<string, Set<string>> } {
  const byName = new Map(plans.map((p) => [p.name.trim().toLowerCase(), p]));
  const has = new Map<string, Set<string>>();
  const resolve = (p: PricingPlan, seen: Set<string>): Set<string> => {
    const done = has.get(p.code);
    if (done) return done;
    const out = new Set<string>();
    if (seen.has(p.code)) return out;
    seen.add(p.code);
    for (const f of p.features) {
      const m = INHERIT.exec(f.trim());
      const parent = m ? byName.get(m[1].trim().toLowerCase()) : undefined;
      if (parent) resolve(parent, seen).forEach((x) => out.add(x));
      else if (!m && !LIMIT.test(f.trim())) out.add(f.trim());
    }
    has.set(p.code, out);
    return out;
  };
  const rows: string[] = [];
  for (const p of plans) resolve(p, new Set()).forEach((f) => { if (!rows.includes(f)) rows.push(f); });
  return { rows, has };
}

/** Plan-by-plan comparison built from the published plans. Scrolls sideways inside its own frame on small screens. */
export function PlanComparison({ plans, discount = null }: { plans: PricingPlan[]; discount?: PlanDiscount | null }) {
  const { rows, has } = resolveFeatures(plans);
  const rec = recommendedIndex(plans.length);
  const th = "px-4 py-4 text-left align-bottom font-normal sm:px-6";
  const first = "sticky left-0 z-10 w-[42%] min-w-[150px] max-sm:w-[140px] max-sm:min-w-[140px] max-sm:max-w-[140px] bg-white px-4 py-3 text-left text-[14px] font-normal text-ink shadow-[1px_0_0_#e4e6eb] sm:px-6";
  const cell = "px-4 py-3 text-center text-[14px] tabular-nums text-ink sm:px-6";
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="relative overflow-x-auto overscroll-x-contain" tabIndex={0} role="region" aria-label="Plan comparison table">
        <table className="w-full border-collapse" style={{ minWidth: `${180 + plans.length * 150}px` }}>
          <caption className="sr-only">Comparison of NexHR plans: prices, employee limits and included features</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className={cn(first, "align-bottom text-[13px] font-semibold text-muted")}>Compare</th>
              {plans.map((p, i) => (
                <th key={p.code} scope="col" className={cn(th, "text-center", i === rec && "bg-brand-50")}>
                  <span className="block font-display text-[17px] font-bold tracking-tight text-ink">{p.name}</span>
                  {i === rec && <span className="mt-0.5 block text-[12px] font-semibold text-brand-700">Recommended</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <tr>
              <th scope="row" className={first}>Employees</th>
              {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-brand-50")}>Up to {fmt(p.maxEmployees)}</td>)}
            </tr>
            <tr>
              <th scope="row" className={first}>Monthly price</th>
              {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-brand-50")}>{p.priceMonthly > 0 ? <>{discount && <span className="mr-1.5 text-muted line-through"><Money usd={p.priceMonthly} /></span>}<Money usd={discounted(p.priceMonthly, discount)} /></> : "Free"}</td>)}
            </tr>
            {plans.some((p) => p.priceYearly > 0) && (
              <tr>
                <th scope="row" className={first}>Yearly price</th>
                {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-brand-50")}>{p.priceYearly > 0 ? <>{discount && <span className="mr-1.5 text-muted line-through"><Money usd={p.priceYearly} /></span>}<Money usd={discounted(p.priceYearly, discount)} /></> : <span className="text-muted">Monthly only</span>}</td>)}
              </tr>
            )}
            <tr>
              <th scope="row" className={first}>Free trial</th>
              {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-brand-50")}>14 days</td>)}
            </tr>
            {rows.map((f) => (
              <tr key={f} className="group/row transition-colors duration-150 hover:bg-brand-50/70">
                {/* the label cell has its own white background (it stays put while the table scrolls sideways) */}
                <th scope="row" className={cn(first, "transition-colors duration-150 group-hover/row:bg-[#F1F3FE] group-hover/row:text-brand-800")}>{f}</th>
                {plans.map((p, i) => (
                  <td key={p.code} className={cn(cell, i === rec && "bg-brand-50")}>
                    {has.get(p.code)?.has(f)
                      ? <><Check className="mx-auto h-[18px] w-[18px] text-brand-600" aria-hidden /><span className="sr-only">Included</span></>
                      : <><Minus className="mx-auto h-4 w-4 text-[#b4b9c8]" aria-hidden /><span className="sr-only">Not included</span></>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-line">
              <td className={cn(first, "text-muted")}><span className="sr-only">Start a trial</span></td>
              {plans.map((p, i) => (
                <td key={p.code} className={cn("px-3 py-5 text-center sm:px-5", i === rec && "bg-brand-50")}>
                  <Link href={`/register?plan=${encodeURIComponent(p.code)}`} className={cn(i === rec ? btnPrimary : btnSecondary, "whitespace-nowrap px-4 text-[13px]")}>
                    Start trial<span className="sr-only"> on the {p.name} plan</span>
                  </Link>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
