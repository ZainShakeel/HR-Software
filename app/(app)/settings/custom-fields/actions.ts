"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin, assertCanManage } from "@/lib/permissions";
import { audit } from "@/lib/notify";

const TYPES = ["TEXT", "NUMBER", "DATE", "SELECT"];

export async function addCustomField(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const label = reqStr(fd, "label", "Label").slice(0, 60);
    const type = TYPES.includes(str(fd, "type")) ? str(fd, "type") : "TEXT";
    const options = type === "SELECT" ? [...new Set(str(fd, "options").split(/[,\n]/).map((o) => o.trim()).filter(Boolean))].slice(0, 30) : [];
    if (type === "SELECT" && options.length < 2) throw new UserError("Give at least two choices, separated by commas.");
    const count = await db.customField.count({ where: { companyId: s.companyId } });
    if (count >= 30) throw new UserError("You can add up to 30 custom fields.");
    if (await db.customField.findFirst({ where: { companyId: s.companyId, label: { equals: label, mode: "insensitive" } } })) throw new UserError("A field with this name already exists.");
    const f = await db.customField.create({ data: { companyId: s.companyId, label, type, options, sortOrder: count } });
    await audit(s, "CREATE", "CustomField", f.id, `Added custom field "${label}"`);
    revalidatePath("/settings/custom-fields");
    return "Field added";
  });
}

export async function deleteCustomField(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const r = await db.customField.deleteMany({ where: { id, companyId: s.companyId } });
    if (r.count) await audit(s, "DELETE", "CustomField", id, "Removed a custom field");
    revalidatePath("/settings/custom-fields");
    return "Field removed (saved values stay hidden)";
  });
}

/** Saves the custom values of one employee. Empty values are removed; values are checked against the field type. */
export async function saveCustomValues(employeeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    await assertCanManage(employeeId);
    const fields = await db.customField.findMany({ where: { companyId: s.companyId } });
    const out: Record<string, string> = {};
    for (const f of fields) {
      const v = str(fd, `f_${f.id}`);
      if (!v) continue;
      if (f.type === "NUMBER" && !Number.isFinite(Number(v))) throw new UserError(`${f.label} must be a number.`);
      if (f.type === "DATE" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new UserError(`${f.label} must be a date.`);
      if (f.type === "SELECT" && !f.options.includes(v)) throw new UserError(`Choose a valid option for ${f.label}.`);
      out[f.id] = v.slice(0, 200);
    }
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { id: true } });
    if (!emp) throw new UserError("Employee not found.");
    await db.employee.update({ where: { id: emp.id }, data: { customValues: out } });
    await audit(s, "UPDATE", "Employee", emp.id, "Updated custom fields");
    revalidatePath(`/people/${emp.id}`);
    return "Saved";
  });
}
