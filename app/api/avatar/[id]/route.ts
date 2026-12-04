import { db } from "@/lib/db";
import { getPlatformSession, getSession } from "@/lib/session";

/** Serves a sign-in account's profile picture to signed-in people of the same company (or to console users). */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  const platform = s ? null : await getPlatformSession();
  if (!s && !platform) return new Response("Unauthorized", { status: 401 });
  const a = await db.userAvatar.findUnique({ where: { userId: id }, include: { user: { select: { companyId: true } } } });
  if (!a || (s && a.user.companyId !== s.companyId)) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(a.data), { headers: { "Content-Type": a.mimeType, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" } });
}
