import { getPlatformSession } from "@/lib/session";
import { canPlatform } from "@/lib/platform-access";
import { today, ymd } from "@/lib/dates";
import { csvResponse, toCsv } from "@/lib/format";
import { PLATFORM_TZ } from "@/lib/platform";
import { periodOf, revenueReport } from "@/lib/platform/revenue";

/** CSV of revenue per company (super admins only). */
export async function GET(req: Request) {
  const s = await getPlatformSession();
  if (!s || !canPlatform(s, "revenue")) return new Response("Not authorised", { status: 401 });
  const period = periodOf(new URL(req.url).searchParams.get("period") ?? undefined);
  const r = await revenueReport(period);
  const csv = toCsv(
    ["Company", "Country", "Plan", "Status", "Payments", `Paid (${r.currency})`, "Last payment", "Paid until", `Monthly value (${r.currency})`],
    r.rows.map((x) => [x.company, x.country ?? "", x.plan ?? "", x.status, x.payments, x.total, x.lastPaidAt ? ymd(x.lastPaidAt) : "", x.paidUntil ? ymd(x.paidUntil) : "", x.mrr]),
  );
  return csvResponse(`nexhr-revenue-${period}-${ymd(today(PLATFORM_TZ))}.csv`, csv);
}
