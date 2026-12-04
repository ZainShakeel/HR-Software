/** Plans shown on the public marketing site. Never throws: an unreachable database simply yields no plans. */
import { db } from "@/lib/db";

export interface PublicPlan { code: string; name: string; description: string | null; priceMonthly: number; priceYearly: number; currency: string; maxEmployees: number; features: string[] }

export async function getPublicPlans(): Promise<PublicPlan[]> {
  try {
    return await db.plan.findMany({
      where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { priceMonthly: "asc" }],
      select: { code: true, name: true, description: true, priceMonthly: true, priceYearly: true, currency: true, maxEmployees: true, features: true },
    });
  } catch (e) {
    console.error("[marketing] could not load plans", e);
    return [];
  }
}

/** A discount shown on the plan prices while an offer that carries it is live. */
export interface PlanDiscount { percent: number; label: string; endsAt: string | null }

/**
 * The plan discount in force right now, or null. It comes from a live offer (Platform -> Offers) that has
 * "show on plans" ticked and a percentage as its big figure, e.g. "40%". Never throws.
 */
export async function getPlanDiscount(): Promise<PlanDiscount | null> {
  try {
    const offers = await db.offer.findMany({ where: { isActive: true, showOnPlans: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] }, orderBy: { updatedAt: "desc" }, select: { name: true, badge: true, bigText: true, endsAt: true } });
    for (const o of offers) {
      const m = /^\s*(\d{1,2}(?:\.\d+)?)\s*%/.exec(o.bigText ?? "");
      const percent = m ? Number(m[1]) : 0;
      if (percent > 0 && percent <= 90) return { percent, label: o.badge || o.name, endsAt: o.endsAt ? o.endsAt.toISOString() : null };
    }
    return null;
  } catch (e) {
    console.error("[marketing] could not load the plan discount", e);
    return null;
  }
}
