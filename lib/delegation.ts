/**
 * Approval delegation: while a manager is away, a colleague they choose can approve for the manager's team.
 * The delegate gets the manager's team in getTeamIds() (lib/permissions), so leave, attendance, expense and request
 * approvals, the team pages and the mobile app all follow without any other change. A delegate can never decide
 * their own requests: those checks already exist wherever approvals are decided.
 */
import { db } from "@/lib/db";
import { today } from "@/lib/dates";

/** Employees whose approvals this employee covers today. */
export async function delegatedFromIds(companyId: string, employeeId: string, tz: string): Promise<string[]> {
  const day = today(tz);
  const rows = await db.approvalDelegate.findMany({ where: { companyId, toEmployeeId: employeeId, startDate: { lte: day }, endDate: { gte: day } }, select: { fromEmployeeId: true } });
  return [...new Set(rows.map((r) => r.fromEmployeeId))];
}

/** Sign-in ids of the people covering for this manager today (to be told about new requests). */
export async function delegateUserIds(companyId: string, managerEmployeeId: string): Promise<string[]> {
  const company = await db.company.findUnique({ where: { id: companyId }, select: { timezone: true } });
  const day = today(company?.timezone);
  const rows = await db.approvalDelegate.findMany({
    where: { companyId, fromEmployeeId: managerEmployeeId, startDate: { lte: day }, endDate: { gte: day } },
    select: { toEmployee: { select: { userId: true } } },
  });
  return rows.map((r) => r.toEmployee.userId).filter((x): x is string => !!x);
}
