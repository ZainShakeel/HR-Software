"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";
import { fullName } from "@/lib/format";
import { LIMIT_PUNCH, LIMIT_WFH, typeLimitKey } from "@/lib/limits";

/** Saves one employee's own monthly limits. Empty = follow the company; a number (0-99) = this person's limit. */
export async function saveEmployeeLimits(employeeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { firstName: true, lastName: true } });
    if (!emp) throw new UserError("Employee not found.");
    const types = await db.requestType.findMany({ where: { companyId: s.companyId }, select: { id: true } });
    const valid = new Set([LIMIT_WFH, LIMIT_PUNCH, ...types.map((t) => typeLimitKey(t.id))]);
    let set = 0, cleared = 0;
    for (const [k, v] of fd.entries()) {
      if (!k.startsWith("limit|") || typeof v !== "string") continue;
      const key = k.slice(6);
      if (!valid.has(key)) continue;
      if (v.trim() === "") { cleared += (await db.employeeLimit.deleteMany({ where: { employeeId, key } })).count; continue; }
      const n = Math.round(Number(v));
      if (!Number.isFinite(n) || n < 0 || n > 99) throw new UserError("A limit must be a number from 0 to 99, or empty.");
      await db.employeeLimit.upsert({ where: { employeeId_key: { employeeId, key } }, update: { perMonth: n }, create: { companyId: s.companyId, employeeId, key, perMonth: n } });
      set++;
    }
    await audit(s, "UPDATE", "EmployeeLimit", employeeId, `Updated request limits of ${fullName(emp)} (${set} own limit${set === 1 ? "" : "s"}${cleared ? `, ${cleared} removed` : ""})`);
    revalidatePath(`/people/${employeeId}`);
    return set ? `Saved. ${fullName(emp)} has ${set} own limit${set === 1 ? "" : "s"}.` : `${fullName(emp)} follows the company's limits.`;
  });
}
