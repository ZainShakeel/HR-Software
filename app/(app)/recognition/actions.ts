"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";
import { isAdmin } from "@/lib/permissions";
import { audit, notifyEmployees } from "@/lib/notify";
import { fullName } from "@/lib/format";

import { KUDOS_VALUES } from "@/components/recognition/values";
const DAILY_LIMIT = 5;

export async function giveKudos(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    if (!s.employeeId) throw new UserError("Only employees with a profile can give recognition.");
    const toId = reqStr(fd, "toEmployeeId", "Colleague");
    if (toId === s.employeeId) throw new UserError("You cannot recognise yourself.");
    const to = await db.employee.findFirst({ where: { id: toId, companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] } }, select: { id: true, firstName: true, lastName: true } });
    if (!to) throw new UserError("Colleague not found.");
    const value = str(fd, "value");
    if (!KUDOS_VALUES.includes(value)) throw new UserError("Choose a value.");
    const message = reqStr(fd, "message", "Message").slice(0, 400);
    if (message.length < 5) throw new UserError("Write a few words about what they did.");
    const since = new Date(Date.now() - 24 * 3600 * 1000);
    if ((await db.kudos.count({ where: { fromEmployeeId: s.employeeId, createdAt: { gte: since } } })) >= DAILY_LIMIT) throw new UserError(`You can give up to ${DAILY_LIMIT} recognitions a day.`);
    await db.kudos.create({ data: { companyId: s.companyId, fromEmployeeId: s.employeeId, toEmployeeId: to.id, value, message } });
    await notifyEmployees([to.id], { title: `${s.name} recognised you for ${value}`, body: message.slice(0, 140), link: "/recognition", type: "SUCCESS" });
    revalidatePath("/recognition"); revalidatePath("/dashboard");
    return `Recognition sent to ${to.firstName}`;
  });
}

export async function deleteKudos(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const k = await db.kudos.findFirst({ where: { id, companyId: s.companyId }, include: { toEmployee: { select: { firstName: true, lastName: true } } } });
    if (!k) throw new UserError("Already removed.");
    if (!isAdmin(s) && k.fromEmployeeId !== s.employeeId) throw new UserError("You can only remove your own posts.");
    await db.kudos.delete({ where: { id } });
    if (isAdmin(s)) await audit(s, "DELETE", "Kudos", id, `Removed recognition for ${fullName(k.toEmployee)}`);
    revalidatePath("/recognition"); revalidatePath("/dashboard");
    return "Removed";
  });
}
