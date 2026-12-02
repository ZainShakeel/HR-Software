import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, currentTenantSlug, verifyHandoffToken } from "@/lib/session";

/**
 * Completes a sign-in that started on the main site: /auth/handoff?t=<one-time token>&next=/dashboard
 * is opened on the company's own subdomain, where the session cookie is then set.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const userId = await verifyHandoffToken(url.searchParams.get("t") ?? "");
  const host = await currentTenantSlug();
  if (!userId || !host) redirect("/login");
  const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, isActive: true, company: { select: { slug: true } } } });
  if (!user || !user.isActive || user.company?.slug !== host) redirect("/login");
  await createSession(user.id);
  const next = url.searchParams.get("next") ?? "/dashboard";
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}
