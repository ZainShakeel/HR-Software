"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, UserError, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";
import { myEmployeeId } from "@/lib/permissions";
import { audit, notifyEmployees } from "@/lib/notify";
import { addDays, fmtDate, parseDate, today } from "@/lib/dates";
import { fullName } from "@/lib/format";

const done = () => { revalidatePath("/account"); revalidatePath("/dashboard"); };

/** "While I am away": hand my team's approvals to a colleague for a period. */
export async function addDelegation(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const me = myEmployeeId(s);
    const to = reqStr(fd, "toEmployeeId", "Colleague");
    const start = parseDate(fd.get("startDate")), end = parseDate(fd.get("endDate"));
    const day = today(s.company.timezone);
    if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) throw new UserError("Choose the first and last day.");
    if (start < day) throw new UserError("The first day cannot be in the past.");
    if (end < start) throw new UserError("The last day cannot be before the first day.");
    if (end > addDays(start, 60)) throw new UserError("Choose a period of at most 60 days.");
    if (to === me) throw new UserError("Choose a colleague other than yourself.");
    const [delegate, self] = await Promise.all([
      db.employee.findFirst({ where: { id: to, companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] }, userId: { not: null } }, select: { id: true, firstName: true, lastName: true } }),
      db.employee.findFirst({ where: { id: me, companyId: s.companyId }, select: { firstName: true, lastName: true } }),
    ]);
    if (!delegate) throw new UserError("That colleague cannot be chosen (they must be a current employee with a sign-in).");
    const clash = await db.approvalDelegate.count({ where: { companyId: s.companyId, fromEmployeeId: me, toEmployeeId: to, endDate: { gte: start }, startDate: { lte: end } } });
    if (clash) throw new UserError(`${fullName(delegate)} is already covering for you in that period.`);
    await db.approvalDelegate.create({ data: { companyId: s.companyId, fromEmployeeId: me, toEmployeeId: to, startDate: start, endDate: end } });
    await notifyEmployees([to], { title: `${self ? fullName(self) : s.name} asked you to approve for their team`, body: `From ${fmtDate(start)} to ${fmtDate(end)} you can approve leave and requests of their team. They appear in your approvals.`, link: "/dashboard", type: "ACTION" });
    await audit(s, "CREATE", "ApprovalDelegate", null, `${s.name} handed approvals to ${fullName(delegate)} from ${fmtDate(start)} to ${fmtDate(end)}`);
    done();
    return `${fullName(delegate)} can approve for your team from ${fmtDate(start)} to ${fmtDate(end)}.`;
  });
}

export async function removeDelegation(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const row = await db.approvalDelegate.findFirst({ where: { id, companyId: s.companyId, fromEmployeeId: myEmployeeId(s) }, select: { id: true, toEmployeeId: true } });
    if (!row) throw new UserError("This arrangement no longer exists.");
    await db.approvalDelegate.delete({ where: { id } });
    await notifyEmployees([row.toEmployeeId], { title: "An approval arrangement was cancelled", body: `${s.name} no longer needs you to approve for their team.`, link: "/dashboard", type: "INFO" });
    await audit(s, "DELETE", "ApprovalDelegate", id, `${s.name} cancelled an approval hand-over`);
    done();
    return "Cancelled. Your team's requests come back to you.";
  });
}
