/** Plan helpers shared by the server-rendered comparison table and the client pricing cards. */
export interface PricingPlan { code: string; name: string; description: string | null; priceMonthly: number; priceYearly: number; currency: string; maxEmployees: number; features: string[] }

/** The plan we point most teams to: the middle of the range (second of two). */
export const recommendedIndex = (count: number) => (count >= 3 ? Math.floor((count - 1) / 2) : count === 2 ? 1 : -1);
