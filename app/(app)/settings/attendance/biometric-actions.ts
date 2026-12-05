"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";
import { parseDeviceLog, recordDevicePunches } from "@/lib/attendance/device";

/** Upload a log exported from a fingerprint / face machine. */
export async function importDeviceLog(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const file = fd.get("file");
    if (!file || typeof file === "string" || file.size === 0) throw new UserError("Choose the log file exported from the machine.");
    if (file.size > 5 * 1024 * 1024) throw new UserError("The file is too large (maximum 5 MB). Export a shorter period.");
    const { punches, bad } = parseDeviceLog(await file.text(), s.company.timezone);
    if (punches.length === 0) throw new UserError("No punches could be read. The file needs an ID and a date-time on each line, for example: 9  2026-12-05 09:02:11");
    const r = await recordDevicePunches(s.companyId, punches);
    await audit(s, "IMPORT", "Attendance", null, `Imported ${punches.length} biometric punches (${r.days} attendance days updated)`);
    revalidatePath("/attendance");
    return { message: `${r.days} attendance day${r.days === 1 ? "" : "s"} updated from ${punches.length} punches`, data: { ...r, unreadable: bad } };
  });
}
export async function addDevice(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const name = reqStr(fd, "name", "Name").slice(0, 60);
    const serial = reqStr(fd, "serial", "Serial number").replace(/\s+/g, "").slice(0, 60);
    if (!/^[A-Za-z0-9_-]{4,}$/.test(serial)) throw new UserError("Enter the serial number exactly as shown on the machine (letters and numbers).");
    if (await db.biometricDevice.findUnique({ where: { serial } })) throw new UserError("This serial number is already registered.");
    const d = await db.biometricDevice.create({ data: { companyId: s.companyId, name, serial } });
    await audit(s, "CREATE", "BiometricDevice", d.id, `Registered attendance machine ${name} (${serial})`);
    revalidatePath("/settings/attendance");
    return "Machine registered";
  });
}
export async function removeDevice(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const d = await db.biometricDevice.findFirst({ where: { id, companyId: s.companyId } });
    if (!d) throw new UserError("This machine no longer exists.");
    await db.biometricDevice.delete({ where: { id } });
    await audit(s, "DELETE", "BiometricDevice", id, `Removed attendance machine ${d.name} (${d.serial})`);
    revalidatePath("/settings/attendance");
    return "Machine removed. It can no longer send attendance.";
  });
}
