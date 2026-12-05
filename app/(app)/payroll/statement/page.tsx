import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { isAdmin } from "@/lib/permissions";
import { dayOf, fiscalYearOf, fmtDate, monthName, today } from "@/lib/dates";
import { fullName, round2 } from "@/lib/format";
import { EmptyState, PageHeader } from "@/components/ui";
import { AutoSubmitSelect, PrintButton } from "@/components/ui/client";
import { LINE } from "@/lib/payroll/calc";
import { payrollSettings } from "@/lib/payroll/queries";
import { companyCurrencyOnly } from "@/lib/display-currency";
import { amountInWords } from "@/lib/payroll/words";

export const metadata = { title: "Salary and tax certificate" };

/**
 * Yearly salary and tax deduction certificate for one employee: month by month earnings, income tax deducted and
 * net pay for a fiscal year, taken from released payslips. Employees open their own; admins open anyone's.
 * It is the employer's certificate (useful for the employee's tax return); it is not a government form.
 */
export default async function StatementPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await requireSession();
  companyCurrencyOnly(); // an official document: never show converted amounts
  const sp = await searchParams;
  const admin = isAdmin(s);
  const employeeId = admin && sp.employee ? sp.employee : s.employeeId;
  if (!employeeId) notFound();
  const [emp, company, settings] = await Promise.all([
    db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { id: true, firstName: true, lastName: true, code: true, cnic: true, ntn: true, joinDate: true, exitDate: true, designation: { select: { title: true } }, department: { select: { name: true } } } }),
    db.company.findUnique({ where: { id: s.companyId }, select: { name: true, logoUrl: true, address: true, city: true, country: true, phone: true, email: true, ntn: true } }),
    payrollSettings(s.companyId),
  ]);
  if (!emp) notFound();
  const startMonth = settings.fiscalYearStartMonth;
  const slips = await db.payslip.findMany({
    where: { companyId: s.companyId, employeeId: emp.id, run: { status: { in: ["APPROVED", "PAID"] } } },
    orderBy: [{ year: "asc" }, { month: "asc" }],
    select: { id: true, month: true, year: true, totalEarnings: true, totalDeductions: true, incomeTax: true, netPay: true, isPaid: true, lines: { select: { type: true, code: true, amount: true } } },
  });
  const now = today(s.company.timezone);
  const years = [...new Set(slips.map((p) => fiscalYearOf(p.year, p.month, startMonth)))].reverse();
  const current = fiscalYearOf(now.getUTCFullYear(), now.getUTCMonth() + 1, startMonth);
  const fy = sp.fy && years.includes(sp.fy) ? sp.fy : years.includes(current) ? current : years[0] ?? current;
  const rows = slips.filter((p) => fiscalYearOf(p.year, p.month, startMonth) === fy).map((p) => {
    const sum = (codes: string[]) => round2(p.lines.filter((l) => codes.includes(l.code)).reduce((a, l) => a + l.amount, 0));
    const nonTaxable = sum([LINE.EXPENSE, LINE.ADJ_NT]);
    return { ...p, nonTaxable, eobi: sum([LINE.EOBI]), pf: sum([LINE.PF]), other: round2(p.totalDeductions - p.incomeTax) };
  });
  const tot = (f: (r: (typeof rows)[number]) => number) => round2(rows.reduce((a, r) => a + f(r), 0));
  const totals = { earnings: tot((r) => r.totalEarnings), nonTaxable: tot((r) => r.nonTaxable), tax: tot((r) => r.incomeTax), other: tot((r) => r.other), net: tot((r) => r.netPay), eobi: tot((r) => r.eobi), pf: tot((r) => r.pf) };
  const cur = s.company.currency;
  const amt = (n: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  const name = fullName(emp);
  const startYear = Number(fy.slice(0, 4));
  const period = startMonth === 1 ? `1 January ${startYear} to 31 December ${startYear}` : `${monthName(startMonth)} ${startYear} to ${monthName(((startMonth + 10) % 12) + 1)} ${startYear + 1}`;
  const companyAddress = [company?.address, company?.city, company?.country].filter(Boolean).join(", ");
  const back = admin && emp.id !== s.employeeId ? { href: "/payroll?tab=salaries", label: "Salaries" } : { href: "/payroll?tab=mine", label: "My payslips" };
  const info: [string, string][] = [
    ["Employee name", name], ["Employee code", emp.code],
    ["Designation", emp.designation?.title ?? "—"], ["Department", emp.department?.name ?? "—"],
    ["CNIC", emp.cnic ?? "—"], ["NTN", emp.ntn ?? "—"],
    ["Date of joining", fmtDate(emp.joinDate)], ["Months covered", `${rows.length} of 12`],
  ];
  const th = "border-b border-line px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted";
  const td = "border-b border-line px-3 py-1.5 tabular-nums";

  return (
    <div className="mx-auto max-w-4xl">
      <style>{`@media print { html, body { height: auto !important; } .h-dvh { height: auto !important; } .overflow-hidden, .overflow-y-auto { overflow: visible !important; } @page { size: A4; margin: 12mm; } }`}</style>
      <div className="no-print">
        <PageHeader back={back} title="Salary and tax certificate" description={`${name} · ${emp.code}`}
          actions={<>
            {years.length > 0 && (
              <form method="get" className="flex items-center gap-2">
                {admin && sp.employee && <input type="hidden" name="employee" value={emp.id} />}
                <AutoSubmitSelect name="fy" defaultValue={fy} aria-label="Fiscal year" className="w-36">{years.map((y) => <option key={y} value={y}>FY {y}</option>)}</AutoSubmitSelect>
              </form>
            )}
            {rows.length > 0 && <PrintButton />}
          </>} />
      </div>

      {rows.length === 0 ? <div className="rounded-xl border border-line bg-white"><EmptyState title="No payslips for this fiscal year" description="The certificate is built from approved payslips. It appears once the first payroll of the year that includes this employee is approved." /></div> : (
        <article className="print-area rounded-xl border border-line bg-white p-6 shadow-card sm:p-9">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-5">
            <div className="flex items-center gap-4">
              {company?.logoUrl && <img src={company.logoUrl} alt="" className="h-14 w-14 rounded-lg object-contain" />}
              <div>
                <div className="text-xl font-bold tracking-tight text-ink">{company?.name ?? s.company.name}</div>
                {companyAddress && <div className="text-[13px] text-muted">{companyAddress}</div>}
                <div className="text-[13px] text-muted">{[company?.phone, company?.email, company?.ntn ? `NTN ${company.ntn}` : null].filter(Boolean).join(" · ")}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Certificate</div>
              <div className="text-lg font-semibold text-ink">Salary and tax deduction, FY {fy}</div>
              <div className="text-[13px] text-muted">{period}</div>
            </div>
          </header>

          <section className="mt-5 grid gap-x-8 gap-y-2 text-[13px] sm:grid-cols-2">
            {info.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-dashed border-line py-1"><span className="text-muted">{k}</span><span className="text-right font-medium text-ink">{v}</span></div>)}
          </section>

          <section className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-[13px]">
              <thead><tr className="bg-canvas/60">
                <th className={`${th} text-left`}>Month</th><th className={`${th} text-right`}>Total earnings</th><th className={`${th} text-right`}>Income tax deducted</th><th className={`${th} text-right`}>Other deductions</th><th className={`${th} text-right`}>Net pay</th>
              </tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className={`${td} text-left text-ink`}>{monthName(r.month)} {r.year}{!r.isPaid && <span className="ml-1 text-[11px] text-amber-700">(approved, not yet paid)</span>}</td>
                    <td className={`${td} text-right`}>{amt(r.totalEarnings)}</td><td className={`${td} text-right`}>{amt(r.incomeTax)}</td><td className={`${td} text-right`}>{amt(r.other)}</td><td className={`${td} text-right font-medium text-ink`}>{amt(r.netPay)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="bg-canvas/60 font-semibold text-ink">
                <td className="px-3 py-2 text-left">Total ({cur})</td><td className="px-3 py-2 text-right tabular-nums">{amt(totals.earnings)}</td><td className="px-3 py-2 text-right tabular-nums">{amt(totals.tax)}</td><td className="px-3 py-2 text-right tabular-nums">{amt(totals.other)}</td><td className="px-3 py-2 text-right tabular-nums">{amt(totals.net)}</td>
              </tr></tfoot>
            </table>
          </section>

          <section className="mt-5 grid gap-3 sm:grid-cols-3">
            {([["Income tax deducted", totals.tax], ["Expense reimbursements and non-taxable payments (included in earnings)", totals.nonTaxable], ["EOBI and provident fund (employee share)", round2(totals.eobi + totals.pf)]] as [string, number][]).map(([k, v]) => (
              <div key={k} className="rounded-lg border border-line px-4 py-3"><div className="text-[11.5px] leading-snug text-muted">{k}</div><div className="mt-1 text-base font-semibold tabular-nums text-ink">{cur} {amt(v)}</div></div>
            ))}
          </section>

          <p className="mt-6 text-[13.5px] leading-relaxed text-ink">
            This is to certify that {name} ({emp.code}{emp.cnic ? `, CNIC ${emp.cnic}` : ""}) was paid total earnings of <b>{cur} {amt(totals.earnings)}</b> by {company?.name ?? s.company.name} for the months listed above in fiscal year {fy}, and that income tax of <b>{cur} {amt(totals.tax)}</b> ({amountInWords(totals.tax, cur)}) was deducted from the salary.
          </p>

          <footer className="mt-12 flex flex-wrap items-end justify-between gap-6 text-[13px]">
            <div className="text-muted">Issued on {fmtDate(dayOf(new Date(), s.company.timezone))}<br />Prepared from the payroll records of {company?.name ?? s.company.name}.</div>
            <div className="w-56 border-t border-ink pt-2 text-center text-muted">Authorised signature and stamp</div>
          </footer>
          <p className="mt-6 border-t border-dashed border-line pt-3 text-[11.5px] leading-relaxed text-muted">This certificate is issued by the employer from its payroll records. It is not a government form. Tax deposit references (CPR numbers) are available from the employer on request.</p>
        </article>
      )}
    </div>
  );
}
