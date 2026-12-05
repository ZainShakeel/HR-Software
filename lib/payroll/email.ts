/**
 * Payslip e-mails. When a payroll is marked as paid, each employee gets their payslip summary by e-mail
 * (net pay, earnings, deductions, attendance) with a link to the full payslip. Controlled by
 * Settings -> Payroll -> "E-mail payslips". Mail goes through lib/notify sendMail, so until an e-mail
 * provider is connected the messages are kept in the Email log instead of being sent.
 */
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { monthName } from "@/lib/dates";
import { sendMail, workspaceUrl } from "@/lib/notify";

const pad = (label: string, value: string) => `${label.padEnd(28, " ")}${value}`;

/** Sends the payslips of a paid run that were not e-mailed yet. Safe to call again; returns how many were sent. */
export async function emailPayslips(runId: string, opts: { force?: boolean } = {}): Promise<number> {
  const run = await db.payrollRun.findUnique({ where: { id: runId }, include: { company: { select: { name: true, slug: true, currency: true, settings: { select: { emailPayslips: true } } } } } });
  if (!run || run.status !== "PAID") return 0;
  if (!opts.force && run.company.settings?.emailPayslips === false) return 0;
  const slips = await db.payslip.findMany({
    where: { runId, ...(opts.force ? {} : { emailedAt: null }) },
    include: { lines: { orderBy: { sortOrder: "asc" } }, employee: { select: { firstName: true, lastName: true, code: true, status: true, user: { select: { email: true, isActive: true } } } } },
  });
  const label = `${monthName(run.month)} ${run.year}`;
  const cur = run.company.currency;
  // Providers limit how fast mail may be sent; go gently when one is connected.
  const gap = process.env.RESEND_API_KEY ? 550 : 0;
  let sent = 0;
  for (const p of slips) {
    const to = p.employee.user?.email;
    if (!to || p.employee.user?.isActive === false) continue;
    const earnings = p.lines.filter((l) => l.type === "EARNING");
    const deductions = p.lines.filter((l) => l.type === "DEDUCTION");
    const text = [
      `Hi ${p.employee.firstName},`,
      "",
      `Your salary for ${label} has been processed by ${run.company.name}.`,
      "",
      pad("Net pay", money(p.netPay, cur)),
      "",
      "Earnings",
      ...earnings.map((l) => pad(`  ${l.name}`.slice(0, 27), money(l.amount, cur))),
      pad("  Total earnings", money(p.totalEarnings, cur)),
      "",
      "Deductions",
      ...(deductions.length ? deductions.map((l) => pad(`  ${l.name}`.slice(0, 27), money(l.amount, cur))) : ["  None"]),
      pad("  Total deductions", money(p.totalDeductions, cur)),
      "",
      `Paid days: ${p.paidDays} of ${p.daysInPeriod}   Present: ${p.presentDays}   Leave: ${p.paidLeaveDays}   Absent: ${p.absentDays}`,
      "",
      `Open the full payslip (you can print it or save it as PDF): ${workspaceUrl(run.company.slug, `/payroll/payslips/${p.id}`)}`,
      "",
      "This e-mail contains your salary details. Please do not forward it. If something looks wrong, contact your HR team.",
    ].join("\n");
    await sendMail({ to, companyId: run.companyId, subject: `Your payslip for ${label} - ${run.company.name}`, text });
    await db.payslip.update({ where: { id: p.id }, data: { emailedAt: new Date() } }).catch(() => {});
    sent++;
    if (gap) await new Promise((r) => setTimeout(r, gap));
  }
  return sent;
}
