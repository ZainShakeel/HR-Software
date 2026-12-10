"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { requirePlatform } from "@/lib/session";

const done = () => { revalidatePath("/platform/system"); revalidatePath("/dashboard"); };

export async function addNotice(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    await requirePlatform("system");
    const title = reqStr(fd, "title", "Title").slice(0, 100);
    const body = reqStr(fd, "body", "Message").slice(0, 400);
    if ((await db.platformNotice.count({ where: { isActive: true } })) >= 3) throw new UserError("Three notices are already live. Switch one off first.");
    await db.platformNotice.create({ data: { title, body, tone: str(fd, "tone") === "WARNING" ? "WARNING" : "INFO" } });
    done();
    return "Notice is live for every company";
  });
}
export async function setNoticeActive(id: string, isActive: boolean): Promise<ActionResult> {
  return act(async () => { await requirePlatform("system"); await db.platformNotice.update({ where: { id }, data: { isActive } }); done(); return isActive ? "Notice switched on" : "Notice switched off"; });
}
export async function deleteNotice(id: string): Promise<ActionResult> {
  return act(async () => { await requirePlatform("system"); await db.platformNotice.deleteMany({ where: { id } }); done(); return "Notice deleted"; });
}
