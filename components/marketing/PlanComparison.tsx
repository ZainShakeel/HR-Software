import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/format";
import { recommendedIndex, type PricingPlan } from "./plans";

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
export function PlanComparison({ plans }: { plans: PricingPlan[] }) {
  const { rows, has } = resolveFeatures(plans);
  const rec = recommendedIndex(plans.length);
  const th = "px-4 py-4 text-left align-bottom font-normal sm:px-6";
  const first = "sticky left-0 z-10 w-[42%] min-w-[150px] bg-[#fdfbf6] px-4 py-3.5 text-left text-[14px] font-normal text-noir-900/80 shadow-[1px_0_0_rgba(7,26,20,.08)] sm:px-6";
  const cell = "px-4 py-3.5 text-center text-[14px] tabular-nums text-noir-900 sm:px-6";
  return (
    <div data-reveal className="overflow-hidden rounded-[28px] border border-noir-900/10 bg-[#fdfbf6] shadow-[0_30px_70px_-50px_rgba(4,16,12,.5)]">
      <div className="overflow-x-auto overscroll-x-contain" tabIndex={0} role="region" aria-label="Plan comparison table">
        <table className="w-full border-collapse" style={{ minWidth: `${180 + plans.length * 150}px` }}>
          <caption className="sr-only">Comparison of NexHR plans: prices, employee limits and included features</caption>
          <thead>
            <tr className="border-b border-noir-900/10">
              <th scope="col" className={cn(first, "align-bottom text-[11px] font-semibold uppercase tracking-[0.22em] text-[#86672c]")}>Compare</th>
              {plans.map((p, i) => (
                <th key={p.code} scope="col" className={cn(th, "text-center", i === rec && "bg-gold-300/20")}>
                  <span className="block font-display text-xl font-light tracking-tight text-noir-900">{p.name}</span>
                  {i === rec && <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#86672c]">Recommended</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-noir-900/[0.07]">
            <tr>
              <th scope="row" className={first}>Employees</th>
              {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-gold-300/10")}>Up to {fmt(p.maxEmployees)}</td>)}
            </tr>
            <tr>
              <th scope="row" className={first}>Monthly price</th>
              {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-gold-300/10")}>{p.priceMonthly > 0 ? `${p.currency} ${fmt(p.priceMonthly)}` : "Free"}</td>)}
            </tr>
            {plans.some((p) => p.priceYearly > 0) && (
              <tr>
                <th scope="row" className={first}>Yearly price</th>
                {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-gold-300/10")}>{p.priceYearly > 0 ? `${p.currency} ${fmt(p.priceYearly)}` : <span className="text-noir-900/40">Monthly only</span>}</td>)}
              </tr>
            )}
            <tr>
              <th scope="row" className={first}>Free trial</th>
              {plans.map((p, i) => <td key={p.code} className={cn(cell, i === rec && "bg-gold-300/10")}>14 days</td>)}
            </tr>
            {rows.map((f) => (
              <tr key={f}>
                <th scope="row" className={first}>{f}</th>
                {plans.map((p, i) => (
                  <td key={p.code} className={cn(cell, i === rec && "bg-gold-300/10")}>
                    {has.get(p.code)?.has(f)
                      ? <><Check className="mx-auto h-[18px] w-[18px] text-brand-600" aria-hidden /><span className="sr-only">Included</span></>
                      : <><Minus className="mx-auto h-4 w-4 text-noir-900/25" aria-hidden /><span className="sr-only">Not included</span></>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-noir-900/10">
              <td className={cn(first, "text-noir-900/50")}><span className="sr-only">Start a trial</span></td>
              {plans.map((p, i) => (
                <td key={p.code} className={cn("px-3 py-5 text-center sm:px-5", i === rec && "bg-gold-300/10")}>
                  <Link href={`/register?plan=${encodeURIComponent(p.code)}`} className={cn("inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full px-5 text-[13px] font-semibold transition-colors", i === rec ? "mk-gold text-noir-950" : "border border-noir-900/20 text-noir-900 hover:bg-noir-900 hover:text-ivory")}>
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
