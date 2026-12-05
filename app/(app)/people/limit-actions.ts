"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";
import { fullName } from "@/lib/format";
import { saveLimitFields } from "@/lib/limits";

/** Saves one employee's own monthly limits. Empty = follow the company; a number (0-99) = this person's limit. */
export async function saveEmployeeLimits(employeeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { firstName: true, lastName: true } });
    if (!emp) throw new UserError("Employee not found.");
    const { set, cleared } = await saveLimitFields(s.companyId, employeeId, fd);
    await audit(s, "UPDATE", "EmployeeLimit", employeeId, `Updated request limits of ${fullName(emp)} (${set} own limit${set === 1 ? "" : "s"}${cleared ? `, ${cleared} removed` : ""})`);
    revalidatePath(`/people/${employeeId}`);
    return set ? `Saved. ${fullName(emp)} has ${set} own limit${set === 1 ? "" : "s"}.` : `${fullName(emp)} follows the company's limits.`;
  });
}
