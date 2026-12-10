"use server";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, reqStr, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";
import { assertPublicUrl, sendTestWebhook, WEBHOOK_EVENTS } from "@/lib/webhooks";

const done = () => revalidatePath("/settings/webhooks");

export async function addWebhook(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const raw = reqStr(fd, "url", "Address");
    let url: URL;
    try { url = await assertPublicUrl(raw); } catch (e) { throw new UserError(e instanceof Error ? e.message : "Invalid address."); }
    const events = WEBHOOK_EVENTS.map((e) => e.key as string).filter((k) => fd.getAll("events").includes(k));
    if (events.length === 0) throw new UserError("Choose at least one event.");
    if ((await db.webhook.count({ where: { companyId: s.companyId } })) >= 10) throw new UserError("You can add up to 10 webhooks.");
    const secret = `whsec_${randomBytes(24).toString("hex")}`;
    const h = await db.webhook.create({ data: { companyId: s.companyId, url: url.toString(), secret, events } });
    await audit(s, "CREATE", "Webhook", h.id, `Added webhook to ${url.host}`);
    done();
    return { message: "Webhook added", data: { secret } };
  });
}

export async function setWebhookActive(id: string, isActive: boolean): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const r = await db.webhook.updateMany({ where: { id, companyId: s.companyId }, data: { isActive, ...(isActive ? { failures: 0 } : {}) } });
    if (!r.count) throw new UserError("Webhook not found.");
    done();
    return isActive ? "Webhook switched on" : "Webhook switched off";
  });
}

export async function deleteWebhook(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const r = await db.webhook.deleteMany({ where: { id, companyId: s.companyId } });
    if (r.count) await audit(s, "DELETE", "Webhook", id, "Removed a webhook");
    done();
    return "Webhook removed";
  });
}

export async function testWebhook(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const h = await db.webhook.findFirst({ where: { id, companyId: s.companyId }, select: { id: true, url: true, secret: true } });
    if (!h) throw new UserError("Webhook not found.");
    await sendTestWebhook(h);
    const after = await db.webhook.findUnique({ where: { id }, select: { lastStatus: true } });
    done();
    if (!/^2\d\d$/.test(after?.lastStatus ?? "")) throw new UserError(`The test failed (${after?.lastStatus ?? "no answer"}). Check the address and that it answers with a 2xx status.`);
    return "Test delivered";
  });
}
