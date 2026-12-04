import { db } from "@/lib/db";
import { getPlatformSession } from "@/lib/session";
import { canPlatform } from "@/lib/platform-access";
import { dayOf, today, ymd } from "@/lib/dates";
import { csvResponse, toCsv } from "@/lib/format";
import { HEADCOUNT_STATUSES, PLATFORM_TZ } from "@/lib/platform";
import { signupFilters } from "@/lib/platform/signups";

/** CSV of every company with its sign-up details (super admins only). Opens in Excel / Google Sheets. */
export async function GET(req: Request) {
  const s = await getPlatformSession();
  if (!s || !canPlatform(s, "signups")) return new Response("Not authorised", { status: 401 });
  const { where } = signupFilters(Object.fromEntries(new URL(req.url).searchParams));
  const rows = await db.company.findMany({
    where, orderBy: { createdAt: "desc" }, take: 20_000,
    include: {
      plan: { select: { name: true } },
      users: { where: { role: "OWNER" }, select: { name: true, email: true, lastLoginAt: true }, take: 1 },
      _count: { select: { employees: { where: { status: { in: [...HEADCOUNT_STATUSES] } } } } },
    },
  });
  const csv = toCsv(
    ["Signed up on", "Company", "Owner name", "Owner e-mail", "Phone", "Country", "City", "Company size", "Industry", "Currency", "Plan", "Status", "Trial ends", "Employees", "Owner last login", "Workspace link"],
    rows.map((c) => [
      ymd(dayOf(c.createdAt, PLATFORM_TZ)), c.name, c.users[0]?.name ?? "", c.users[0]?.email ?? c.email ?? "", c.phone ?? "", c.country ?? "", c.city ?? "", c.size ?? "", c.industry ?? "",
      c.currency, c.plan?.name ?? "", c.status, c.trialEndsAt ? ymd(dayOf(c.trialEndsAt, PLATFORM_TZ)) : "", c._count.employees,
      c.users[0]?.lastLoginAt ? ymd(dayOf(c.users[0].lastLoginAt, PLATFORM_TZ)) : "", `/platform/companies/${c.id}`,
    ]),
  );
  return csvResponse(`nexhr-signups-${ymd(today(PLATFORM_TZ))}.csv`, csv);
}
