/**
 * Monthly limits on what an employee may request.
 * The company sets a limit for everyone (Settings); one employee can be given a different number on their profile.
 * A limit counts pending and approved requests; rejected and cancelled ones give the allowance back.
 */
import { db } from "@/lib/db";
import { UserError } from "@/lib/action";
import { monthName, monthRange, zonedTime, addDays } from "@/lib/dates";

export const LIMIT_WFH = "WFH", LIMIT_PUNCH = "PUNCH";
export const typeLimitKey = (typeId: string) => `TYPE:${typeId}`;

/** The number that applies to this employee: their own override, else the company's (null = no limit). */
export async function allowedPerMonth(employeeId: string, key: string, companyDefault: number | null | undefined): Promise<number | null> {
  const own = await db.employeeLimit.findUnique({ where: { employeeId_key: { employeeId, key } }, select: { perMonth: true } });
  return own ? own.perMonth : companyDefault ?? null;
}

/** Work-from-home or attendance-correction requests: counted in the month of the date being requested. */
export async function assertAttendanceLimit(companyId: string, employeeId: string, kind: "WFH" | "PUNCH", day: Date): Promise<void> {
  const settings = await db.companySettings.findUnique({ where: { companyId }, select: { wfhDaysPerMonth: true, punchRequestsPerMonth: true } });
  const allowed = await allowedPerMonth(employeeId, kind, kind === "WFH" ? settings?.wfhDaysPerMonth : settings?.punchRequestsPerMonth);
  if (allowed == null) return;
  const { start, end } = monthRange(day.getUTCFullYear(), day.getUTCMonth() + 1);
  const used = await db.attendanceRequest.count({
    where: { companyId, employeeId, date: { gte: start, lte: end }, status: { in: ["PENDING", "APPROVED"] }, type: kind === "WFH" ? "WORK_FROM_HOME" : { in: ["MISSED_PUNCH", "CORRECTION"] } },
  });
  if (used >= allowed) {
    const what = kind === "WFH" ? "work-from-home day" : "attendance correction request";
    throw new UserError(allowed === 0 ? `Your company's policy does not allow ${what}s for you. Talk to your HR team.` : `You have used all ${allowed} ${what}${allowed === 1 ? "" : "s"} allowed for ${monthName(day.getUTCMonth() + 1)}. Talk to your HR team if you need more.`);
  }
}

/** Company-defined request types: counted by the month in which the request is sent. */
export async function assertTypeLimit(companyId: string, employeeId: string, type: { id: string; name: string; perMonth: number | null }, today: Date, tz: string): Promise<void> {
  const allowed = await allowedPerMonth(employeeId, typeLimitKey(type.id), type.perMonth);
  if (allowed == null) return;
  const { start, end } = monthRange(today.getUTCFullYear(), today.getUTCMonth() + 1);
  const used = await db.staffRequest.count({ where: { companyId, employeeId, typeId: type.id, status: { in: ["PENDING", "APPROVED"] }, createdAt: { gte: zonedTime(start, "00:00", tz), lt: zonedTime(addDays(end, 1), "00:00", tz) } } });
  if (used >= allowed) throw new UserError(allowed === 0 ? `Your company's policy does not allow "${type.name}" requests for you. Talk to your HR team.` : `You have already made ${used} "${type.name}" request${used === 1 ? "" : "s"} this month; the limit is ${allowed}. Talk to your HR team if you need more.`);
}

export interface LimitRow { key: string; label: string; company: number | null }
/** The limits a company has, for the "Request limits" boxes on the add-employee form and the profile. */
export async function limitRows(companyId: string): Promise<LimitRow[]> {
  const [settings, types] = await Promise.all([
    db.companySettings.findUnique({ where: { companyId }, select: { wfhDaysPerMonth: true, punchRequestsPerMonth: true } }),
    db.requestType.findMany({ where: { companyId, isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, perMonth: true } }),
  ]);
  return [
    { key: LIMIT_WFH, label: "Work-from-home days", company: settings?.wfhDaysPerMonth ?? null },
    { key: LIMIT_PUNCH, label: "Missed punch / correction requests", company: settings?.punchRequestsPerMonth ?? null },
    ...types.map((t) => ({ key: typeLimitKey(t.id), label: `${t.name} requests`, company: t.perMonth })),
  ];
}
/**
 * Saves the "limit|<key>" boxes of a form for one employee: a number (0-99) becomes that person's own limit,
 * an empty box removes it (the company's limit applies). Returns how many own limits were set and removed.
 */
export async function saveLimitFields(companyId: string, employeeId: string, fd: FormData): Promise<{ set: number; cleared: number }> {
  const valid = new Set((await limitRows(companyId)).map((r) => r.key));
  let set = 0, cleared = 0;
  for (const [k, v] of fd.entries()) {
    if (!k.startsWith("limit|") || typeof v !== "string") continue;
    const key = k.slice(6);
    if (!valid.has(key)) continue;
    if (v.trim() === "") { cleared += (await db.employeeLimit.deleteMany({ where: { employeeId, key } })).count; continue; }
    const n = Math.round(Number(v));
    if (!Number.isFinite(n) || n < 0 || n > 99) throw new UserError("A limit must be a number from 0 to 99, or empty.");
    await db.employeeLimit.upsert({ where: { employeeId_key: { employeeId, key } }, update: { perMonth: n }, create: { companyId, employeeId, key, perMonth: n } });
    set++;
  }
  return { set, cleared };
}
