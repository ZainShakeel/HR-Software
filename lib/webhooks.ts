import { createHmac, randomUUID } from "node:crypto";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { db } from "./db";

export const WEBHOOK_EVENTS = [
  { key: "employee.created", label: "Employee added" },
  { key: "employee.exited", label: "Employee resigned or terminated" },
  { key: "leave.approved", label: "Leave approved" },
  { key: "leave.rejected", label: "Leave rejected" },
] as const;

/** True for addresses a company must never be able to make our server call (loopback, private, link-local, metadata). */
export function isPrivateAddress(ip: string): boolean {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:127.") || v.startsWith("::ffff:10.") || v.startsWith("::ffff:192.168.") || v.startsWith("::ffff:169.254.");
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

/** Throws a readable message when the URL is not a public https address. */
export async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try { u = new URL(raw); } catch { throw new Error("Enter a full address starting with https://"); }
  if (u.protocol !== "https:") throw new Error("The address must start with https://");
  if (u.username || u.password) throw new Error("Remove the user name and password from the address.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("That address is not public.");
  const ips = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => { throw new Error("That address could not be found."); })).map((r) => r.address);
  if (ips.length === 0 || ips.some(isPrivateAddress)) throw new Error("That address is not public.");
  return u;
}

async function deliver(hook: { id: string; url: string; secret: string }, event: string, body: string) {
  let status = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await assertPublicUrl(hook.url);
      const ts = Math.floor(Date.now() / 1000);
      const sig = createHmac("sha256", hook.secret).update(`${ts}.${body}`).digest("hex");
      const res = await fetch(hook.url, {
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(6000),
        headers: { "content-type": "application/json", "user-agent": "NexHR-Webhook/1", "x-nexhr-event": event, "x-nexhr-timestamp": String(ts), "x-nexhr-signature": `sha256=${sig}` },
        body,
      });
      status = String(res.status);
      if (res.ok) break;
    } catch (e) { status = e instanceof Error ? e.message.slice(0, 80) : "error"; }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
  }
  const ok = /^2\d\d$/.test(status);
  await db.webhook.update({ where: { id: hook.id }, data: ok ? { failures: 0, lastStatus: status, lastAt: new Date() } : { failures: { increment: 1 }, lastStatus: status, lastAt: new Date() } }).catch(() => {});
  // A receiver that keeps failing is switched off so it stops slowing things down; the company sees this on the page.
  if (!ok) await db.webhook.updateMany({ where: { id: hook.id, failures: { gte: 10 } }, data: { isActive: false } }).catch(() => {});
}

/** Sends the event to every active webhook of the company that subscribed to it. Never throws and never blocks the caller. */
export function emitWebhook(companyId: string, event: string, data: Record<string, unknown>): void {
  void (async () => {
    const hooks = await db.webhook.findMany({ where: { companyId, isActive: true, events: { has: event } }, select: { id: true, url: true, secret: true } });
    if (!hooks.length) return;
    const body = JSON.stringify({ id: randomUUID(), event, createdAt: new Date().toISOString(), data });
    await Promise.all(hooks.map((h) => deliver(h, event, body)));
  })().catch(() => {});
}

export async function sendTestWebhook(hook: { id: string; url: string; secret: string }) {
  await deliver(hook, "ping", JSON.stringify({ id: randomUUID(), event: "ping", createdAt: new Date().toISOString(), data: { message: "This is a test from NexHR." } }));
}
