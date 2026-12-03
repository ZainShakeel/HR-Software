import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Health check for the hosting platform: 200 when the server can reach the database. */
export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
