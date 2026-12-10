"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, type ActionResult } from "@/lib/action";
import { requireSession } from "@/lib/session";

/** Creates (or replaces) the person's private calendar link. Replacing it switches the old link off. */
export async function newCalendarLink(): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    await db.user.update({ where: { id: s.userId }, data: { calendarToken: randomBytes(24).toString("base64url") } });
    revalidatePath("/account");
    return "Calendar link ready";
  });
}
export async function removeCalendarLink(): Promise<ActionResult> {
  return act(async () => {
    const s = await requireSession();
    await db.user.update({ where: { id: s.userId }, data: { calendarToken: null } });
    revalidatePath("/account");
    return "Calendar link switched off";
  });
}
