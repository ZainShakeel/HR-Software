/** Revenue per company for the platform console (super admins only). Built from recorded subscription payments. */
import { db } from "@/lib/db";
import { round2 } from "@/lib/format";
import { monthlyEquivalent } from "./billing";

export const REVENUE_PERIODS = [
  { key: "all", label: "All time" },
  { key: "year", label: "This year" },
  { key: "12m", label: "Last 12 months" },
  { key: "month", label: "This month" },
] as const;
export type RevenuePeriod = (typeof REVENUE_PERIODS)[number]["key"];
export const periodOf = (v: string | undefined): RevenuePeriod => (REVENUE_PERIODS.some((p) => p.key === v) ? (v as RevenuePeriod) : "all");

function since(period: RevenuePeriod, now: Date): Date | null {
  if (period === "year") return new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  if (period === "month") return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  if (period === "12m") return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
  return null;
}

export interface RevenueRow {
  companyId: string; company: string; status: string; plan: string | null; country: string | null;
  payments: number; total: number; lastPaidAt: Date | null; paidUntil: Date | null; mrr: number;
}

/**
 * One row per company that has ever paid (plus its running monthly value), and the totals.
 * A payment is a subscription with an amount above zero that was not cancelled; it counts in the period it started.
 */
export async function revenueReport(period: RevenuePeriod) {
  const now = new Date();
  const from = since(period, now);
  const [subs, companies] = await Promise.all([
    db.subscription.findMany({ where: { amount: { gt: 0 }, status: { in: ["ACTIVE", "EXPIRED"] }, cycle: { not: "TRIAL" } }, select: { companyId: true, amount: true, currency: true, cycle: true, startDate: true, endDate: true, status: true } }),
    db.company.findMany({ select: { id: true, name: true, status: true, country: true, plan: { select: { name: true } } } }),
  ]);
  const byCompany = new Map<string, RevenueRow>();
  const info = new Map(companies.map((c) => [c.id, c]));
  for (const p of subs) {
    const c = info.get(p.companyId);
    if (!c) continue;
    const row = byCompany.get(p.companyId) ?? { companyId: c.id, company: c.name, status: c.status, plan: c.plan?.name ?? null, country: c.country, payments: 0, total: 0, lastPaidAt: null, paidUntil: null, mrr: 0 };
    if (!from || p.startDate >= from) {
      row.payments += 1; row.total = round2(row.total + p.amount);
      if (!row.lastPaidAt || p.startDate > row.lastPaidAt) row.lastPaidAt = p.startDate;
    }
    if (p.status === "ACTIVE" && p.startDate <= now && p.endDate >= now) { row.mrr = round2(row.mrr + monthlyEquivalent(p)); if (!row.paidUntil || p.endDate > row.paidUntil) row.paidUntil = p.endDate; }
    byCompany.set(p.companyId, row);
  }
  const rows = [...byCompany.values()].filter((r) => r.payments > 0 || r.mrr > 0).sort((a, b) => b.total - a.total || b.mrr - a.mrr);
  const currency = subs[0]?.currency ?? "USD";
  return {
    rows, currency,
    total: round2(rows.reduce((n, r) => n + r.total, 0)), mrr: round2(rows.reduce((n, r) => n + r.mrr, 0)),
    payments: rows.reduce((n, r) => n + r.payments, 0), paying: rows.filter((r) => r.mrr > 0).length, companies: companies.length,
  };
}
