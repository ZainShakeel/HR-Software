"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, optStr, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";
import { isAdmin, myEmployeeId } from "@/lib/permissions";
import { audit, notifyEmployees } from "@/lib/notify";
import { saveUpload } from "@/lib/files";
import { fmtDate, parseDate, today } from "@/lib/dates";
import { fullName } from "@/lib/format";

const done = (employeeId: string) => { revalidatePath("/training"); revalidatePath(`/people/${employeeId}`); revalidatePath("/me"); };

/** Adds a training course or a certification. Admins can add for anyone; everyone else for themselves. */
export async function addTraining(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const admin = isAdmin(s);
    const employeeId = admin && str(fd, "employeeId") ? str(fd, "employeeId") : myEmployeeId(s);
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { id: true, firstName: true, lastName: true, joinDate: true } });
    if (!emp) throw new UserError("Employee not found.");
    const kind = str(fd, "kind") === "CERTIFICATION" ? "CERTIFICATION" : "TRAINING";
    const title = reqStr(fd, "title", "Title").slice(0, 120);
    const completedOn = parseDate(fd.get("completedOn"));
    if (!completedOn || Number.isNaN(completedOn.getTime())) throw new UserError("Enter the date it was completed.");
    if (completedOn > today(s.company.timezone)) throw new UserError("The completion date cannot be in the future.");
    const expiresOn = kind === "CERTIFICATION" && str(fd, "expiresOn") ? parseDate(fd.get("expiresOn")) : null;
    if (expiresOn && (Number.isNaN(expiresOn.getTime()) || expiresOn <= completedOn)) throw new UserError("The expiry date must be after the completion date.");
    const hoursRaw = str(fd, "hours");
    const hours = hoursRaw ? Number(hoursRaw) : null;
    if (hours != null && (!Number.isFinite(hours) || hours <= 0 || hours > 2000)) throw new UserError("Hours must be a positive number.");
    const fileId = await saveUpload(s, fd.get("file"), { ownerEmployeeId: emp.id, accept: /^(image\/(png|jpe?g|webp)|application\/pdf)$/ });
    const rec = await db.trainingRecord.create({ data: { companyId: s.companyId, employeeId: emp.id, kind, title, provider: optStr(fd, "provider")?.slice(0, 120) ?? null, completedOn, expiresOn, hours, note: optStr(fd, "note")?.slice(0, 500) ?? null, fileId, createdByName: s.name } });
    if (admin && emp.id !== s.employeeId) {
      await notifyEmployees([emp.id], { title: `A ${kind === "CERTIFICATION" ? "certification" : "training"} was added to your record`, body: `${title}, completed ${fmtDate(completedOn)}.`, link: "/training", type: "INFO" });
      await audit(s, "CREATE", "TrainingRecord", rec.id, `Added ${kind.toLowerCase()} "${title}" for ${fullName(emp)}`);
    }
    done(emp.id);
    return `${kind === "CERTIFICATION" ? "Certification" : "Training"} saved`;
  });
}

export async function deleteTraining(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    const r = await db.trainingRecord.findFirst({ where: { id, companyId: s.companyId }, include: { employee: { select: { id: true, firstName: true, lastName: true } } } });
    if (!r) throw new UserError("This record no longer exists.");
    if (!isAdmin(s) && r.employeeId !== s.employeeId) throw new UserError("You can only remove your own records.");
    await db.trainingRecord.delete({ where: { id } });
    if (isAdmin(s)) await audit(s, "DELETE", "TrainingRecord", id, `Removed ${r.kind.toLowerCase()} "${r.title}" of ${fullName(r.employee)}`);
    done(r.employeeId);
    return "Record removed";
  });
}
