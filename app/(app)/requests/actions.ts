"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, bool, numOf, optStr, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";
import { saveUpload } from "@/lib/files";
import { cancelOwnRequest, createRequest, decideStaffRequest } from "@/lib/requests";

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
      name, description: optStr(fd, "description")?.slice(0, 200) ?? null, approver: ["HR", "BOTH"].includes(str(fd, "approver")) ? str(fd, "approver") : "MANAGER",
      askDates: bool(fd, "askDates"), askAmount: bool(fd, "askAmount"), extraLabel: optStr(fd, "extraLabel")?.slice(0, 60) ?? null,
      isActive: id ? bool(fd, "isActive") : true,
      perMonth: str(fd, "perMonth") === "" ? null : Math.min(99, Math.max(0, Math.round(numOf(fd, "perMonth")))),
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

// ───────────── Requests (rules live in lib/requests.ts, shared with the mobile app) ─────────────

export async function submitRequest(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    // Optional attachment (a ticket, a quotation, a photo ...), visible to the employee and to admins.
    const fileId = s.employeeId ? await saveUpload(s, fd.get("file"), { ownerEmployeeId: s.employeeId, accept: /^(image\/(png|jpe?g|webp)|application\/pdf)$/ }) : null;
    const message = await createRequest(s, { fileId, typeId: reqStr(fd, "typeId", "Request type"), details: reqStr(fd, "details", "Details"), startDate: optStr(fd, "startDate"), endDate: optStr(fd, "endDate"), amount: str(fd, "amount") ? numOf(fd, "amount") : null, extra: optStr(fd, "extra") });
    done();
    return message;
  });
}
export async function cancelRequest(id: string): Promise<ActionResult> {
  return act(async () => { const s = await requireSession(); const message = await cancelOwnRequest(s, id); done(); return message; });
}
export async function decideRequest(id: string, approve: boolean, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => { const s = await requireSession(); const message = await decideStaffRequest(s, id, approve, optStr(fd, "note")); done(); return message; });
}
