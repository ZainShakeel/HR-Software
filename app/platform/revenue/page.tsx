import Link from "next/link";
import { Banknote, Building2, Download, Receipt, TrendingUp } from "lucide-react";
import { requirePlatform } from "@/lib/session";
import { fmtDate } from "@/lib/dates";
import { money } from "@/lib/format";
import { buttonClass, EmptyState, FilterBar, PageHeader, Section, StatCard, StatusBadge, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { AutoSubmitSelect } from "@/components/ui/client";
import { periodOf, REVENUE_PERIODS, revenueReport } from "@/lib/platform/revenue";

export const metadata = { title: "Revenue" };

export default async function RevenuePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePlatform("revenue");
  const sp = await searchParams;
  const period = periodOf(sp.period);
  const r = await revenueReport(period);
  const label = REVENUE_PERIODS.find((p) => p.key === period)!.label.toLowerCase();
  const share = (n: number) => (r.total > 0 ? Math.round((n / r.total) * 100) : 0);
  return (
    <>
      <PageHeader title="Revenue" description="How much each company has paid. Only super admins can open this page."
        actions={<a href={`/platform/revenue/export?period=${period}`} download className={buttonClass("outline")}><Download className="h-4 w-4" />Export CSV</a>} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={`Revenue, ${label}`} value={money(r.total, r.currency)} hint={`${r.payments} payment${r.payments === 1 ? "" : "s"}`} icon={<Banknote />} tone="green" />
        <StatCard label="Monthly recurring (MRR)" value={money(r.mrr, r.currency)} hint="Value of subscriptions running today" icon={<TrendingUp />} tone="brand" />
        <StatCard label="Paying companies" value={r.paying} hint={`of ${r.companies} workspaces`} icon={<Building2 />} tone="purple" />
        <StatCard label="Average per paying company" value={money(r.paying ? Math.round((r.mrr / r.paying) * 100) / 100 : 0, r.currency)} hint="Per month" icon={<Receipt />} tone="amber" />
      </div>

      <FilterBar>
        <AutoSubmitSelect name="period" defaultValue={period} aria-label="Period">
          {REVENUE_PERIODS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
        </AutoSubmitSelect>
        <span className="self-center text-[13px] text-muted">A payment counts in the period its subscription started. Record payments from a company's page.</span>
      </FilterBar>

      <Section padded={false} title="Revenue by company" description={`Highest first, ${label}`}>
        {r.rows.length === 0 ? <EmptyState icon={<Banknote />} title="No payments in this period" description="When you record a subscription payment on a company's page, it appears here." /> : (
          <Table>
            <THead><TR><TH>Company</TH><TH>Plan</TH><TH>Status</TH><TH className="text-right">Payments</TH><TH className="text-right">Paid</TH><TH>Share</TH><TH>Last payment</TH><TH>Paid until</TH><TH className="text-right">Monthly value</TH></TR></THead>
            <TBody>
              {r.rows.map((x) => (
                <TR key={x.companyId}>
                  <TD><Link href={`/platform/companies/${x.companyId}`} className="font-medium text-ink hover:text-brand-700 hover:underline">{x.company}</Link>{x.country && <div className="text-xs text-muted">{x.country}</div>}</TD>
                  <TD className="text-muted">{x.plan ?? "No plan"}</TD>
                  <TD><StatusBadge status={x.status} /></TD>
                  <TD className="text-right tabular-nums">{x.payments}</TD>
                  <TD className="text-right font-semibold tabular-nums text-ink">{money(x.total, r.currency)}</TD>
                  <TD><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-canvas"><div className="h-full rounded-full bg-brand-500" style={{ width: `${share(x.total)}%` }} /></div><span className="text-xs tabular-nums text-muted">{share(x.total)}%</span></div></TD>
                  <TD className="whitespace-nowrap text-muted">{x.lastPaidAt ? fmtDate(x.lastPaidAt) : "None in period"}</TD>
                  <TD className="whitespace-nowrap text-muted">{x.paidUntil ? fmtDate(x.paidUntil) : "Not running"}</TD>
                  <TD className="text-right tabular-nums">{x.mrr > 0 ? money(x.mrr, r.currency) : "0"}</TD>
                </TR>
              ))}
              <TR className="bg-brand-50/50 font-semibold">
                <TD>Total</TD><TD /><TD /><TD className="text-right tabular-nums">{r.payments}</TD><TD className="text-right tabular-nums text-ink">{money(r.total, r.currency)}</TD><TD /><TD /><TD /><TD className="text-right tabular-nums">{money(r.mrr, r.currency)}</TD>
              </TR>
            </TBody>
          </Table>
        )}
      </Section>
    </>
  );
}
