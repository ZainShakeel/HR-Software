import { db } from "@/lib/db";
import { getPlatformSession } from "@/lib/session";
import { canPlatform } from "@/lib/platform-access";
import { dayOf, today, ymd } from "@/lib/dates";
import { csvResponse, toCsv } from "@/lib/format";
import { PLATFORM_TZ } from "@/lib/platform";

/** CSV of chat leads (super admins only). Opens in Excel / Google Sheets. */
export async function GET(req: Request) {
  const s = await getPlatformSession();
  if (!s || !canPlatform(s, "leads")) return new Response("Not authorised", { status: 401 });
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") ?? "").trim();
  const status = ["NEW", "CONTACTED", "CLOSED"].includes(sp.get("status") ?? "") ? sp.get("status")! : "";
  const rows = await db.chatLead.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}),
    },
    orderBy: { createdAt: "desc" }, take: 20_000,
  });
  const csv = toCsv(
    ["Received on", "Name", "E-mail", "Phone", "Status", "Page", "Questions asked"],
    rows.map((r) => {
      const turns = (Array.isArray(r.transcript) ? r.transcript : []) as unknown as { role: string; content: string }[];
      return [ymd(dayOf(r.createdAt, PLATFORM_TZ)), r.name, r.email, r.phone ?? "", r.status, r.page ?? "", turns.filter((t) => t.role === "user").map((t) => t.content).join(" | ")];
    }),
  );
  return csvResponse(`nexhr-chat-leads-${ymd(today(PLATFORM_TZ))}.csv`, csv);
}
