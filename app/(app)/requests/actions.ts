"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, bool, numOf, optStr, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";
import { assertAdmin, canManage, isAdmin, myEmployeeId } from "@/lib/permissions";
import { audit, notifyAdmins, notifyApprovers, notifyEmployees } from "@/lib/notify";
import { fmtDate, parseDate } from "@/lib/dates";
import { fullName, money, round2 } from "@/lib/format";

const done = () => { revalidatePath("/requests"); revalidatePath("/settings/requests"); revalidatePath("/dashboard"); };

// ───────────── Request types (company admins) ─────────────

/** Ready-made types a company can add with one click. */
const STARTERS: { name: string; description: string; approver: "MANAGER" | "HR"; askDates?: boolean; askAmount?: boolean; extraLabel?: string }[] = [
  { name: "Salary certificate", description: "A letter confirming your salary, for a bank, visa or rental.", approver: "HR", extraLabel: "Addressed to (bank, embassy ...)" },
  { name: "Experience / employment letter", description: "A letter confirming that you work here.", approver: "HR", extraLabel: "Addressed to" },
  { name: "Employee ID card", description: "A new or replacement ID card.", approver: "HR" },
  { name: "Visiting cards", description: "Business cards with your name and designation.", approver: "MANAGER", extraLabel: "Quantity" },
  { name: "Equipment", description: "Laptop, monitor, headset or other equipment you need for work.", approver: "MANAGER", extraLabel: "Item needed" },
  { name: "Shift change", description: "Ask to work a different shift for some days.", approver: "MANAGER", askDates: true, extraLabel: "Shift you want" },
  { name: "Short leave", description: "Leave the office for a couple of hours.", approver: "MANAGER", askDates: true, extraLabel: "From and to time" },
  { name: "Official travel", description: "Permission and arrangements for a work trip.", approver: "MANAGER", askDates: true, askAmount: true, extraLabel: "Destination" },
];

export async function saveRequestType(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const id = str(fd, "id");
    const name = reqStr(fd, "name", "Name").slice(0, 60);
    const data = {
      name, description: optStr(fd, "description")?.slice(0, 200) ?? null, approver: str(fd, "approver") === "HR" ? "HR" : "MANAGER",
      askDates: bool(fd, "askDates"), askAmount: bool(fd, "askAmount"), extraLabel: optStr(fd, "extraLabel")?.slice(0, 60) ?? null,
      isActive: id ? bool(fd, "isActive") : true,
    };
    const clash = await db.requestType.findFirst({ where: { companyId: s.companyId, name: { equals: name, mode: "insensitive" }, ...(id ? { id: { not: id } } : {}) }, select: { id: true } });
    if (clash) throw new UserError(`A request type named "${name}" already exists.`);
    if (id) {
      const existing = await db.requestType.findFirst({ where: { id, companyId: s.companyId } });
      if (!existing) throw new UserError("This request type no longer exists.");
      await db.requestType.update({ where: { id }, data });
    } else {
      const last = await db.requestType.aggregate({ where: { companyId: s.companyId }, _max: { sortOrder: true } });
      await db.requestType.create({ data: { ...data, companyId: s.companyId, sortOrder: (last._max.sortOrder ?? 0) + 1 } });
    }
    await audit(s, id ? "UPDATE" : "CREATE", "RequestType", id || null, `${id ? "Updated" : "Added"} request type "${name}"`);
    done();
    return id ? "Request type saved" : "Request type added";
  });
}
export async function deleteRequestType(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const t = await db.requestType.findFirst({ where: { id, companyId: s.companyId }, include: { _count: { select: { requests: true } } } });
    if (!t) throw new UserError("This request type no longer exists.");
    if (t._count.requests > 0) {
      // Keep the history: switch it off instead of deleting.
      await db.requestType.update({ where: { id }, data: { isActive: false } });
      await audit(s, "UPDATE", "RequestType", id, `Switched off request type "${t.name}" (it has ${t._count.requests} requests)`);
      done();
      return `"${t.name}" has requests, so it was switched off instead of deleted. People can no longer choose it.`;
    }
    await db.requestType.delete({ where: { id } });
    await audit(s, "DELETE", "RequestType", id, `Deleted request type "${t.name}"`);
    done();
    return "Request type deleted";
  });
}
export async function addStarterTypes(): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const have = new Set((await db.requestType.findMany({ where: { companyId: s.companyId }, select: { name: true } })).map((t) => t.name.toLowerCase()));
    const add = STARTERS.filter((t) => !have.has(t.name.toLowerCase()));
    if (add.length === 0) return "All the suggested types are already in your list";
    const last = await db.requestType.aggregate({ where: { companyId: s.companyId }, _max: { sortOrder: true } });
    await db.requestType.createMany({ data: add.map((t, i) => ({ companyId: s.companyId, name: t.name, description: t.description, approver: t.approver, askDates: !!t.askDates, askAmount: !!t.askAmount, extraLabel: t.extraLabel ?? null, sortOrder: (last._max.sortOrder ?? 0) + 1 + i })) });
    await audit(s, "CREATE", "RequestType", null, `Added ${add.length} suggested request types`);
    done();
    return `Added ${add.length} request type${add.length === 1 ? "" : "s"}. Edit or remove any of them.`;
  });
}

// ───────────── Requests ─────────────

export async function submitRequest(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const employeeId = myEmployeeId(s);
    const type = await db.requestType.findFirst({ where: { id: reqStr(fd, "typeId", "Request type"), companyId: s.companyId, isActive: true } });
    if (!type) throw new UserError("Choose a request type.");
    const details = reqStr(fd, "details", "Details").slice(0, 2000);
    let startDate: Date | null = null, endDate: Date | null = null, amount: number | null = null;
    if (type.askDates) {
      startDate = parseDate(fd.get("startDate"));
      endDate = parseDate(fd.get("endDate")) ?? startDate;
      if (!startDate) throw new UserError("Choose the date.");
      if (endDate! < startDate) throw new UserError("The end date cannot be before the start date.");
    }
    if (type.askAmount) {
      amount = round2(numOf(fd, "amount"));
      if (!(amount > 0)) throw new UserError("Enter the amount.");
    }
    const extra = type.extraLabel ? optStr(fd, "extra")?.slice(0, 300) ?? null : null;
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { firstName: true, lastName: true } });
    await db.staffRequest.create({ data: { companyId: s.companyId, typeId: type.id, employeeId, startDate, endDate, amount, extra, details } });
    const note = { title: `${type.name} request from ${emp ? fullName(emp) : s.name}`, body: details.slice(0, 140), link: "/requests?tab=approve", type: "ACTION" as const };
    if (type.approver === "HR") await notifyAdmins(s.companyId, note, s.userId); else await notifyApprovers(s.companyId, employeeId, note);
    done();
    return "Request sent. You will be notified when it is decided.";
  });
}

export async function cancelRequest(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const r = await db.staffRequest.findFirst({ where: { id, companyId: s.companyId, employeeId: myEmployeeId(s) } });
    if (!r) throw new UserError("Request not found.");
    if (r.status !== "PENDING") throw new UserError("Only a pending request can be cancelled.");
    await db.staffRequest.update({ where: { id }, data: { status: "CANCELLED", decidedAt: new Date() } });
    done();
    return "Request cancelled";
  });
}

export async function decideRequest(id: string, approve: boolean, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const r = await db.staffRequest.findFirst({ where: { id, companyId: s.companyId }, include: { type: true, employee: { select: { id: true, firstName: true, lastName: true } } } });
    if (!r) throw new UserError("Request not found.");
    if (r.status !== "PENDING") throw new UserError(`This request is already ${r.status.toLowerCase()}.`);
    if (r.employeeId === s.employeeId) throw new UserError("You cannot decide your own request.");
    // HR-type requests are decided by admins; manager-type by the reporting line (admins can always decide).
    const allowed = isAdmin(s) || (r.type.approver === "MANAGER" && (await canManage(s, r.employeeId)));
    if (!allowed) throw new UserError("You do not have permission to decide this request.");
    const note = optStr(fd, "note")?.slice(0, 500) ?? null;
    if (!approve && !note) throw new UserError("Please write a short reason for rejecting.");
    const claimed = await db.staffRequest.updateMany({ where: { id, status: "PENDING" }, data: { status: approve ? "APPROVED" : "REJECTED", decidedByName: s.name, decisionNote: note, decidedAt: new Date() } });
    if (claimed.count === 0) throw new UserError("Someone else has already decided this request.");
    await notifyEmployees([r.employeeId], { title: `Your ${r.type.name} request was ${approve ? "approved" : "rejected"}`, body: note ?? (approve ? `Approved by ${s.name}.` : undefined), link: "/requests", type: approve ? "SUCCESS" : "WARNING" });
    await audit(s, approve ? "APPROVE" : "REJECT", "StaffRequest", id, `${approve ? "Approved" : "Rejected"} ${r.type.name} request of ${fullName(r.employee)}${r.amount ? ` (${money(r.amount, s.company.currency)})` : ""}${r.startDate ? ` for ${fmtDate(r.startDate)}` : ""}`);
    done();
    return approve ? "Request approved" : "Request rejected";
  });
}
