/** Plans shown on the public marketing site. Never throws: an unreachable database simply yields no plans. */
import { db } from "@/lib/db";

/**
 * Small in-memory cache for data shown on the public site. The pages render per request (the database is not
 * reachable while the site is built), so without this every visit would run the same queries.
 * Entries live for a minute; the console clears them when plans, offers or reviews change (clearPublicCache).
 * A failed load is never cached.
 */
const store = new Map<string, { at: number; value: unknown }>();
const TTL_MS = 60_000;
export async function cachedPublic<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value as T;
  const value = await load();
  store.set(key, { at: Date.now(), value });
  return value;
}
export const clearPublicCache = () => store.clear();

export interface PublicPlan { code: string; name: string; description: string | null; priceMonthly: number; priceYearly: number; currency: string; maxEmployees: number; features: string[] }

export async function getPublicPlans(): Promise<PublicPlan[]> {
  try {
    return await cachedPublic("plans", () => db.plan.findMany({
      where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { priceMonthly: "asc" }],
      select: { code: true, name: true, description: true, priceMonthly: true, priceYearly: true, currency: true, maxEmployees: true, features: true },
    }));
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
    const offers = await cachedPublic("plan-discount", () => db.offer.findMany({ where: { isActive: true, showOnPlans: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] }, orderBy: { updatedAt: "desc" }, select: { name: true, badge: true, bigText: true, endsAt: true } }));
    for (const o of offers) {
      if (o.endsAt && o.endsAt <= new Date()) continue;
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
