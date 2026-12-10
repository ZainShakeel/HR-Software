import { db } from "@/lib/db";
import { addDays, today } from "@/lib/dates";
import { icsEscape } from "@/lib/ics";

/** Private calendar feed (ICS) of the company holidays and the person's own approved leave. The secret link is the login. */
export const dynamic = "force-dynamic";

const esc = icsEscape;
const d8 = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const clean = token.replace(/\.ics$/i, "");
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(clean)) return new Response("Not found", { status: 404 });
  const user = await db.user.findFirst({ where: { calendarToken: clean }, select: { isActive: true, companyId: true, employee: { select: { id: true } }, company: { select: { name: true, timezone: true, status: true } } } });
  if (!user || !user.isActive || !user.companyId || !user.company || ["SUSPENDED", "CANCELLED"].includes(user.company.status)) return new Response("Not found", { status: 404 });
  const from = addDays(today(user.company.timezone), -60);
  const to = addDays(from, 425);
  const [holidays, leaves] = await Promise.all([
    db.holiday.findMany({ where: { companyId: user.companyId, date: { gte: from, lte: to } }, orderBy: { date: "asc" } }),
    user.employee ? db.leaveRequest.findMany({ where: { employeeId: user.employee.id, status: "APPROVED", endDate: { gte: from }, startDate: { lte: to } }, include: { leaveType: { select: { name: true } } } }) : Promise.resolve([]),
  ]);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const ev = (uid: string, start: Date, endInclusive: Date, title: string) =>
    ["BEGIN:VEVENT", `UID:${uid}@nexhr`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d8(start)}`, `DTEND;VALUE=DATE:${d8(addDays(endInclusive, 1))}`, `SUMMARY:${esc(title)}`, "TRANSP:TRANSPARENT", "END:VEVENT"];
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NexHR//Calendar//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${esc(user.company.name)} (NexHR)`, "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H",
    ...holidays.flatMap((h) => ev(`h-${h.id}`, h.date, h.date, `${h.name}${h.isOptional ? " (optional)" : ""}`)),
    ...leaves.flatMap((l) => ev(`l-${l.id}`, l.startDate, l.endDate, `On leave: ${l.leaveType.name}${l.isHalfDay ? " (half day)" : ""}`)),
    "END:VCALENDAR",
  ];
  return new Response(lines.join("\r\n") + "\r\n", { headers: { "content-type": "text/calendar; charset=utf-8", "cache-control": "private, max-age=900", "content-disposition": 'inline; filename="nexhr.ics"' } });
}
