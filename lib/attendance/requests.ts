/**
 * Attendance requests from employees: missed punch, time correction and work from home.
 * One set of rules for the website and the mobile app.
 */
import { db } from "@/lib/db";
import { UserError } from "@/lib/action";
import type { Session } from "@/lib/session";
import { notifyApprovers } from "@/lib/notify";
import { fmtDate, parseDate, today } from "@/lib/dates";
import { fullName } from "@/lib/format";
import { buildPunchTimes, getPolicy, offDayResolver } from "@/lib/attendance/engine";
import { loadRoster, rosteredOf, rosterKey } from "@/lib/attendance/roster";
import { ensureLeaveBalances } from "@/lib/leave-balances";
import { getLeaveContext } from "@/lib/leave/balances";
import { assertAttendanceLimit } from "@/lib/limits";
import { requestTypeLabel, REQUEST_TYPES } from "@/lib/attendance/ui";

const HHMM = /^\d{2}:\d{2}$/;

export async function submitAttendanceRequest(s: Session, input: { type: string; date: string; inTime?: string | null; outTime?: string | null; reason: string }): Promise<string> {
  if (!s.employeeId) throw new UserError("Your account is not linked to an employee profile.");
  const employeeId = s.employeeId, tz = s.company.timezone;
  const type = input.type;
  if (!REQUEST_TYPES.some((t) => t.value === type)) throw new UserError("Choose a request type.");
  const date = parseDate(input.date);
  if (!date || Number.isNaN(date.getTime())) throw new UserError("Date is required.");
  if (date > today(tz)) throw new UserError("You can only request a correction for today or a past date.");
  const reason = input.reason.trim();
  if (reason.length < 5) throw new UserError("Please give a short reason for the request.");
  const inTime = input.inTime && HHMM.test(input.inTime) ? input.inTime : null;
  const outTime = input.outTime && HHMM.test(input.outTime) ? input.outTime : null;
  if (type !== "WORK_FROM_HOME" && type !== "COMP_OFF" && !inTime && !outTime) throw new UserError("Enter the check-in and/or check-out time you are requesting.");

  const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { joinDate: true, firstName: true, lastName: true } });
  if (!emp) throw new UserError("Employee profile not found.");
  if (date < emp.joinDate) throw new UserError(`You joined on ${fmtDate(emp.joinDate)}; choose a date on or after that.`);
  // Company policy: how many of these one person may request in a month. A comp-off has its own rules instead.
  if (type === "COMP_OFF") await assertCompOffEligible(s.companyId, employeeId, date);
  else await assertAttendanceLimit(s.companyId, employeeId, type === "WORK_FROM_HOME" ? "WFH" : "PUNCH", date);
  const dup = await db.attendanceRequest.count({ where: { companyId: s.companyId, employeeId, date, status: "PENDING" } });
  if (dup) throw new UserError(`You already have a pending request for ${fmtDate(date)}. Cancel it first to submit a new one.`);

  const { checkIn, checkOut } = type === "COMP_OFF" ? { checkIn: null, checkOut: null } : buildPunchTimes(date, inTime, outTime, tz);
  // Only a check-out given: it may be past midnight relative to the existing check-in.
  let requestedOut = checkOut;
  if (!checkIn && requestedOut) {
    const existing = await db.attendance.findUnique({ where: { employeeId_date: { employeeId, date } }, select: { checkIn: true } });
    if (existing?.checkIn && requestedOut <= existing.checkIn) requestedOut = new Date(requestedOut.getTime() + 86_400_000);
  }
  await db.attendanceRequest.create({ data: { companyId: s.companyId, employeeId, date, type, requestedIn: checkIn, requestedOut, reason } });
  await notifyApprovers(s.companyId, employeeId, {
    title: type === "COMP_OFF" ? `${fullName(emp)} asked for a comp-off` : `${fullName(emp)} requested an attendance correction`,
    body: `${requestTypeLabel(type)} for ${fmtDate(date)} — ${reason.slice(0, 140)}`,
    link: "/attendance?tab=team", type: "ACTION",
  });
  return "Request sent for approval";
}

export async function cancelAttendanceRequest(s: Session, id: string): Promise<string> {
  const r = await db.attendanceRequest.updateMany({ where: { id, companyId: s.companyId, employeeId: s.employeeId ?? "none", status: "PENDING" }, data: { status: "CANCELLED" } });
  if (!r.count) throw new UserError("Only a pending request can be cancelled.");
  return "Request cancelled";
}

// ── Comp-off: a day off worked, paid back as a day of leave ──

export const COMP_OFF = "COMP_OFF";
const COMP_CODE = "COMP";

/** A comp-off can be asked for a weekend, holiday or rostered day off on which the person checked in and out. */
async function compOffDay(companyId: string, employeeId: string, date: Date) {
  const [emp, policy, row, roster] = await Promise.all([
    db.employee.findFirst({ where: { id: employeeId, companyId }, select: { branchId: true } }),
    getPolicy(companyId),
    db.attendance.findUnique({ where: { employeeId_date: { employeeId, date } } }),
    loadRoster(companyId, date, date, [employeeId]),
  ]);
  const off = await offDayResolver(companyId, date, date, policy);
  const isOff = off(date, emp?.branchId ?? null, rosteredOf(roster.get(rosterKey(employeeId, date))));
  return { isOff, row, policy };
}
export async function assertCompOffEligible(companyId: string, employeeId: string, date: Date): Promise<void> {
  const settings = await db.companySettings.findUnique({ where: { companyId }, select: { compOffEnabled: true } });
  if (settings && !settings.compOffEnabled) throw new UserError("Your company does not use comp-off. Time worked on a day off is handled as overtime.");
  const { isOff, row } = await compOffDay(companyId, employeeId, date);
  if (!isOff) throw new UserError(`${fmtDate(date)} was a normal working day for you. Comp-off is for a weekend, holiday or rostered day off that you worked.`);
  if (!row?.checkIn || !row.checkOut) throw new UserError(`There is no check-in and check-out on ${fmtDate(date)}. If you worked but did not punch, send a Missed punch request first.`);
  const taken = await db.attendanceRequest.count({ where: { companyId, employeeId, date, type: COMP_OFF, status: { in: ["PENDING", "APPROVED"] } } });
  if (taken) throw new UserError(`You already asked for a comp-off for ${fmtDate(date)}.`);
}
/**
 * Approval: adds the earned day (or half day) to the "Compensatory off" leave balance, which is then taken like
 * any other leave. The overtime of that day is cleared so the same hours are not paid twice.
 */
export async function grantCompOff(companyId: string, employeeId: string, date: Date, tz: string): Promise<number> {
  const { isOff, row, policy } = await compOffDay(companyId, employeeId, date);
  if (!isOff || !row?.checkIn || !row.checkOut) throw new UserError("This day no longer qualifies for a comp-off (it is not a day off, or the punches were removed). Reject the request.");
  const days = row.workedMinutes >= policy.workingHoursPerDay * 60 * 0.75 ? 1 : 0.5;
  let type = await db.leaveType.findFirst({ where: { companyId, code: COMP_CODE } });
  if (!type) type = await db.leaveType.create({ data: { companyId, name: "Compensatory off", code: COMP_CODE, color: "#0D9488", daysPerYear: 0, isPaid: true, accrual: "YEARLY", carryForward: false, allowHalfDay: true } });
  const ctx = await getLeaveContext(companyId, tz);
  await ensureLeaveBalances(companyId, employeeId, ctx.year);
  await db.leaveBalance.upsert({
    where: { employeeId_leaveTypeId_year: { employeeId, leaveTypeId: type.id, year: ctx.year } },
    update: { adjusted: { increment: days } }, create: { employeeId, leaveTypeId: type.id, year: ctx.year, adjusted: days },
  });
  await db.attendance.update({ where: { id: row.id }, data: { overtimeMinutes: 0, overtimeApproved: false, note: row.note ? `${row.note} · Comp-off granted` : "Comp-off granted" } });
  return days;
}
