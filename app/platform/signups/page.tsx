import Link from "next/link";
import { CalendarClock, CheckCircle2, Download, Hourglass, Inbox, UserPlus } from "lucide-react";
import { db } from "@/lib/db";
import { requirePlatform } from "@/lib/session";
import { fmtDateTime, timeAgo } from "@/lib/dates";
import { Badge, Button, buttonClass, EmptyState, FilterBar, Input, PageHeader, Section, StatCard, StatusBadge, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { AutoSubmitSelect } from "@/components/ui/client";
import { Pager } from "@/components/platform/Pager";
import { daysUntil, HEADCOUNT_STATUSES, PAGE_SIZE, pageOf, PLATFORM_TZ } from "@/lib/platform";
import { signupFilters } from "@/lib/platform/signups";
import { tenantHost } from "@/lib/tenant-host";

export const metadata = { title: "Sign-ups" };

export default async function SignupsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePlatform("signups");
  const sp = await searchParams;
  const { where, q, status, from, to } = signupFilters(sp);
  const page = pageOf(sp.page);
  const now = Date.now();
  const since = (days: number) => new Date(now - days * 86_400_000);

  const [rows, total, today, week, month, trials, endingSoon, converted, all] = await Promise.all([
    db.company.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: {
        plan: { select: { name: true } },
        users: { where: { role: "OWNER" }, select: { name: true, email: true, lastLoginAt: true }, take: 1 },
        _count: { select: { employees: { where: { status: { in: [...HEADCOUNT_STATUSES] } } } } },
      },
    }),
    db.company.count({ where }),
    db.company.count({ where: { createdAt: { gte: since(1) } } }),
    db.company.count({ where: { createdAt: { gte: since(7) } } }),
    db.company.count({ where: { createdAt: { gte: since(30) } } }),
    db.company.count({ where: { status: "TRIAL", trialEndsAt: { gte: new Date() } } }),
    db.company.count({ where: { status: "TRIAL", trialEndsAt: { gte: new Date(), lte: new Date(now + 3 * 86_400_000) } } }),
    db.company.count({ where: { status: "ACTIVE" } }),
    db.company.count(),
  ]);
  const qs = new URLSearchParams(Object.entries({ q, status, from, to }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <PageHeader title="Sign-ups" description="Every company that started a free trial from the website, newest first."
        actions={<a href={`/platform/signups/export${qs ? `?${qs}` : ""}`} download className={buttonClass("outline")}><Download className="h-4 w-4" />Export CSV</a>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Last 24 hours" value={today} hint={`${week} in 7 days`} icon={<UserPlus />} />
        <StatCard label="Last 30 days" value={month} hint={`${all} in total`} icon={<Inbox />} tone="blue" />
        <StatCard label="Active trials" value={trials} icon={<Hourglass />} tone="amber" href="/platform/signups?status=TRIAL" />
        <StatCard label="Trials ending in 3 days" value={endingSoon} hint="Good time to follow up" icon={<CalendarClock />} tone="red" />
        <StatCard label="Converted to paid" value={converted} hint={all ? `${Math.round((converted / all) * 100)}% of sign-ups` : undefined} icon={<CheckCircle2 />} tone="green" href="/platform/signups?status=ACTIVE" />
      </div>

      <FilterBar>
        <Input name="q" defaultValue={q} placeholder="Search company, owner, e-mail, phone, country" className="w-80 max-w-full" />
        <AutoSubmitSelect name="status" defaultValue={status} aria-label="Status">
          <option value="">All sign-ups</option>
          <option value="TRIAL">On trial</option>
          <option value="EXPIRED">Trial ended, not converted</option>
          <option value="ACTIVE">Converted (active)</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="CANCELLED">Cancelled</option>
        </AutoSubmitSelect>
        <label className="flex items-center gap-1.5 text-[13px] text-muted">From <Input type="date" name="from" defaultValue={from} className="w-40" /></label>
        <label className="flex items-center gap-1.5 text-[13px] text-muted">To <Input type="date" name="to" defaultValue={to} className="w-40" /></label>
        <Button type="submit" variant="outline">Apply</Button>
        {qs && <Link href="/platform/signups" className={buttonClass("ghost")}>Clear</Link>}
      </FilterBar>

      <Section padded={false} title={`${total} sign-up${total === 1 ? "" : "s"}`}>
        {rows.length === 0 ? <EmptyState icon={<Inbox />} title="No sign-ups match" description="New trials from the website appear here as soon as the workspace is created." /> : (
          <Table>
            <THead><TR><TH>Signed up</TH><TH>Company</TH><TH>Contact</TH><TH>Location</TH><TH>Size</TH><TH>Plan</TH><TH>Trial</TH><TH>Activity</TH><TH /></TR></THead>
            <TBody>
              {rows.map((c) => {
                const o = c.users[0];
                const left = c.trialEndsAt ? daysUntil(c.trialEndsAt) : null;
                return (
                  <TR key={c.id}>
                    <TD className="whitespace-nowrap"><div className="font-medium text-ink">{timeAgo(c.createdAt)}</div><div className="text-xs text-muted">{fmtDateTime(c.createdAt, PLATFORM_TZ)}</div></TD>
                    <TD><Link href={`/platform/companies/${c.id}`} className="font-medium text-ink hover:text-brand-700">{c.name}</Link><div className="text-xs text-muted">{tenantHost(c.slug)}</div></TD>
                    <TD>
                      <div className="font-medium text-ink">{o?.name ?? "—"}</div>
                      {o?.email && <a href={`mailto:${o.email}`} className="block text-xs text-brand-700 hover:underline">{o.email}</a>}
                      {c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="block text-xs text-muted hover:text-ink">{c.phone}</a>}
                    </TD>
                    <TD className="whitespace-nowrap">{[c.city, c.country].filter(Boolean).join(", ") || "—"}<div className="text-xs text-muted">{c.currency}</div></TD>
                    <TD className="whitespace-nowrap">{c.size || "—"}</TD>
                    <TD className="whitespace-nowrap">{c.plan?.name ?? "—"}<div className="mt-0.5"><StatusBadge status={c.status} /></div></TD>
                    <TD className="whitespace-nowrap">
                      {c.status !== "TRIAL" || left == null ? <span className="text-muted">—</span>
                        : left > 0 ? <Badge tone={left <= 3 ? "red" : "amber"}>{left} day{left === 1 ? "" : "s"} left</Badge>
                        : <Badge tone="gray">Ended {-left}d ago</Badge>}
                    </TD>
                    <TD className="whitespace-nowrap text-[13px]">
                      <div>{c._count.employees} employee{c._count.employees === 1 ? "" : "s"}</div>
                      <div className="text-xs text-muted">{o?.lastLoginAt ? `Last login ${timeAgo(o.lastLoginAt)}` : "Never signed in again"}</div>
                    </TD>
                    <TD className="text-right"><Link href={`/platform/companies/${c.id}`} className={buttonClass("outline", "sm")}>Open</Link></TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </Section>
      <Pager base="/platform/signups" page={page} total={total} pageSize={PAGE_SIZE} params={{ q, status, from, to }} />
    </>
  );
}
