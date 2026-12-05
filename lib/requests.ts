/**
 * Company-defined requests (ID card, salary certificate, equipment ...): the rules shared by the website
 * (app/(app)/requests/actions.ts) and the mobile API, so both always behave the same.
 */
import { db } from "@/lib/db";
import { UserError } from "@/lib/action";
import type { Session } from "@/lib/session";
import { canManage, getTeamIds, isAdmin } from "@/lib/permissions";
import { audit, notifyAdmins, notifyApprovers, notifyEmployees } from "@/lib/notify";
import { fmtDate, parseDate, today } from "@/lib/dates";
import { assertTypeLimit } from "@/lib/limits";
import { fullName, money, round2 } from "@/lib/format";

export interface NewRequestInput { typeId: string; details: string; startDate?: string | null; endDate?: string | null; amount?: number | null; extra?: string | null }

export async function createRequest(s: Session, input: NewRequestInput): Promise<string> {
  if (!s.employeeId) throw new UserError("Your account is not linked to an employee profile.");
  const type = await db.requestType.findFirst({ where: { id: input.typeId, companyId: s.companyId, isActive: true } });
  if (!type) throw new UserError("Choose a request type.");
  const details = input.details.trim().slice(0, 2000);
  if (!details) throw new UserError("Please write the details of your request.");
  let startDate: Date | null = null, endDate: Date | null = null, amount: number | null = null;
  if (type.askDates) {
    startDate = input.startDate ? parseDate(input.startDate) : null;
    if (!startDate || Number.isNaN(startDate.getTime())) throw new UserError("Choose the date.");
    endDate = input.endDate ? parseDate(input.endDate) : startDate;
    if (!endDate || Number.isNaN(endDate.getTime())) endDate = startDate;
    if (endDate < startDate) throw new UserError("The end date cannot be before the start date.");
  }
  if (type.askAmount) {
    amount = round2(Number(input.amount));
    if (!(amount > 0)) throw new UserError("Enter the amount.");
  }
  await assertTypeLimit(s.companyId, s.employeeId, type, today(s.company.timezone), s.company.timezone);
  const extra = type.extraLabel ? input.extra?.trim().slice(0, 300) || null : null;
  const emp = await db.employee.findFirst({ where: { id: s.employeeId, companyId: s.companyId }, select: { firstName: true, lastName: true } });
  await db.staffRequest.create({ data: { companyId: s.companyId, typeId: type.id, employeeId: s.employeeId, startDate, endDate, amount, extra, details } });
  const note = { title: `${type.name} request from ${emp ? fullName(emp) : s.name}`, body: details.slice(0, 140), link: "/requests?tab=approve", type: "ACTION" as const };
  if (type.approver === "HR") await notifyAdmins(s.companyId, note, s.userId); else await notifyApprovers(s.companyId, s.employeeId, note);
  return "Request sent. You will be notified when it is decided.";
}

export async function cancelOwnRequest(s: Session, id: string): Promise<string> {
  const r = await db.staffRequest.findFirst({ where: { id, companyId: s.companyId, employeeId: s.employeeId ?? "none" } });
  if (!r) throw new UserError("Request not found.");
  if (r.status !== "PENDING") throw new UserError("Only a pending request can be cancelled.");
  await db.staffRequest.update({ where: { id }, data: { status: "CANCELLED", decidedAt: new Date() } });
  return "Request cancelled";
}

export async function decideStaffRequest(s: Session, id: string, approve: boolean, noteText: string | null): Promise<string> {
  const r = await db.staffRequest.findFirst({ where: { id, companyId: s.companyId }, include: { type: true, employee: { select: { id: true, firstName: true, lastName: true } } } });
  if (!r) throw new UserError("Request not found.");
  if (r.status !== "PENDING") throw new UserError(`This request is already ${r.status.toLowerCase()}.`);
  if (r.employeeId === s.employeeId) throw new UserError("You cannot decide your own request.");
  // HR-type requests are decided by admins; manager-type by the reporting line (admins can always decide).
  const allowed = isAdmin(s) || (r.type.approver === "MANAGER" && (await canManage(s, r.employeeId)));
  if (!allowed) throw new UserError("You do not have permission to decide this request.");
  const note = noteText?.trim().slice(0, 500) || null;
  if (!approve && !note) throw new UserError("Please write a short reason for rejecting.");
  const claimed = await db.staffRequest.updateMany({ where: { id, status: "PENDING" }, data: { status: approve ? "APPROVED" : "REJECTED", decidedByName: s.name, decisionNote: note, decidedAt: new Date() } });
  if (claimed.count === 0) throw new UserError("Someone else has already decided this request.");
  await notifyEmployees([r.employeeId], { title: `Your ${r.type.name} request was ${approve ? "approved" : "rejected"}`, body: note ?? (approve ? `Approved by ${s.name}.` : undefined), link: "/requests", type: approve ? "SUCCESS" : "WARNING" });
  await audit(s, approve ? "APPROVE" : "REJECT", "StaffRequest", id, `${approve ? "Approved" : "Rejected"} ${r.type.name} request of ${fullName(r.employee)}${r.amount ? ` (${money(r.amount, s.company.currency)})` : ""}${r.startDate ? ` for ${fmtDate(r.startDate)}` : ""}`);
  return approve ? "Request approved" : "Request rejected";
}

/** The filter for requests this person may decide: admins everything, managers their team's manager-type requests. */
export async function decidableWhere(s: Session) {
  if (isAdmin(s)) return { companyId: s.companyId, status: "PENDING", NOT: s.employeeId ? { employeeId: s.employeeId } : undefined };
  const team = await getTeamIds(s);
  return { companyId: s.companyId, status: "PENDING", employeeId: { in: team }, type: { approver: "MANAGER" } };
}
