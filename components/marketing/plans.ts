/** Plan helpers shared by the server-rendered comparison table and the client pricing cards. */
export interface PricingPlan { code: string; name: string; description: string | null; priceMonthly: number; priceYearly: number; currency: string; maxEmployees: number; features: string[] }

/** A discount applied to every plan price while an offer is running (see getPlanDiscount). */
export interface PlanDiscount { percent: number; label: string; endsAt: string | null }
export const discounted = (price: number, d: PlanDiscount | null | undefined) => (d ? Math.round(price * (100 - d.percent)) / 100 : price);
export const endsLabel = (d: PlanDiscount) => (d.endsAt ? new Date(d.endsAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : null);

/** The plan we point most teams to: the middle of the range (second of two). */
export const recommendedIndex = (count: number) => (count >= 3 ? Math.floor((count - 1) / 2) : count === 2 ? 1 : -1);
