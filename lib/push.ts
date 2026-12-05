/**
 * Push notifications to the mobile app through Expo's push service (free).
 * Phones register their Expo push token with POST /api/mobile/v1/push/register; every in-app notification
 * is then also pushed to the user's phones. Never throws: a push problem must not break the action that caused it.
 */
import { db } from "@/lib/db";

export interface PushNote { title: string; body?: string | null; link?: string | null }

/** Where a tap should open in the app, from the link the website uses. */
export function appRoute(link?: string | null): string {
  if (!link) return "/notifications";
  const payslip = /^\/payroll\/payslips\/([\w-]+)/.exec(link);
  if (payslip) return `/payslip/${payslip[1]}`;
  if (link.startsWith("/payroll")) return "/payslips";
  if (link.startsWith("/attendance") && link.includes("roster")) return "/roster";
  if (link.startsWith("/attendance")) return "/attendance";
  if (link.startsWith("/leave")) return "/leave";
  if (link.startsWith("/announcements")) return "/announcements";
  if (link.startsWith("/requests")) return "/requests";
  return "/notifications";
}

const isExpoToken = (t: string) => /^Expo(nent)?PushToken\[[^\]]+\]$/.test(t);

async function send(messages: { to: string; title: string; body?: string; data: Record<string, string>; sound: "default"; channelId: string; priority: "high" }[]) {
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100);
    try {
      const res = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(chunk), signal: AbortSignal.timeout(15_000),
      });
      const json = (await res.json().catch(() => null)) as { data?: { status: string; details?: { error?: string } }[] } | null;
      // A phone that uninstalled the app or switched notifications off for good: forget its token.
      const dead = (json?.data ?? []).map((t, k) => (t.status === "error" && t.details?.error === "DeviceNotRegistered" ? chunk[k]!.to : null)).filter(Boolean) as string[];
      if (dead.length) await db.pushToken.deleteMany({ where: { token: { in: dead } } });
    } catch (e) {
      console.error("[push]", e instanceof Error ? e.message : e);
    }
  }
}

/** Push one notification to every phone of the given users. */
export async function pushToUsers(userIds: string[], n: PushNote): Promise<void> {
  try {
    if (!userIds.length) return;
    const tokens = await db.pushToken.findMany({ where: { userId: { in: userIds } }, select: { token: true } });
    if (!tokens.length) return;
    await send(tokens.map((t) => ({ to: t.token, title: n.title.slice(0, 120), body: n.body?.slice(0, 240) || undefined, data: { url: appRoute(n.link) }, sound: "default" as const, channelId: "default", priority: "high" as const })));
  } catch (e) {
    console.error("[push]", e instanceof Error ? e.message : e);
  }
}
/** Push notifications that differ per user (same shape as the rows saved to the Notification table). */
export async function pushNotes(notes: { userId: string; title: string; body?: string | null; link?: string | null }[]): Promise<void> {
  try {
    if (!notes.length) return;
    const tokens = await db.pushToken.findMany({ where: { userId: { in: [...new Set(notes.map((x) => x.userId))] } }, select: { token: true, userId: true } });
    if (!tokens.length) return;
    const out = notes.flatMap((n) => tokens.filter((t) => t.userId === n.userId).map((t) => ({ to: t.token, title: n.title.slice(0, 120), body: n.body?.slice(0, 240) || undefined, data: { url: appRoute(n.link) }, sound: "default" as const, channelId: "default", priority: "high" as const })));
    await send(out);
  } catch (e) {
    console.error("[push]", e instanceof Error ? e.message : e);
  }
}
/** Saves (or moves to this user) a phone's push token. */
export async function registerPushToken(userId: string, token: string, platform: string): Promise<boolean> {
  if (!isExpoToken(token)) return false;
  const p = platform === "ios" ? "ios" : "android";
  await db.pushToken.upsert({ where: { token }, update: { userId, platform: p, lastSeenAt: new Date() }, create: { userId, token, platform: p } });
  return true;
}
