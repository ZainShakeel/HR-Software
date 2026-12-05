/**
 * Shift roster: per-date overrides of an employee's usual shift and weekly off.
 *   entry with a shift  -> the person works that shift on that date, even if it is normally a weekend
 *   entry without shift -> day off on that date, even if it is normally a working day
 *   no entry            -> usual shift and the company's weekend days (behaviour without a roster)
 * Public holidays always stay holidays.
 */
import type { Shift } from "@prisma/client";
import { db } from "@/lib/db";
import { ymd } from "@/lib/dates";

export type Rostered = "WORK" | "OFF" | null;
export interface RosterDay { shift: Shift | null }
export const rosterKey = (employeeId: string, day: Date) => `${employeeId}|${ymd(day)}`;

/** Roster entries in a date range, keyed by rosterKey(). `employeeIds` undefined = the whole company. */
export async function loadRoster(companyId: string, from: Date, to: Date, employeeIds?: string[]): Promise<Map<string, RosterDay>> {
  const rows = await db.rosterEntry.findMany({
    where: { companyId, date: { gte: from, lte: to }, ...(employeeIds ? { employeeId: { in: employeeIds } } : {}) },
    include: { shift: true },
  });
  return new Map(rows.map((r) => [rosterKey(r.employeeId, r.date), { shift: r.shift }]));
}
export const rosteredOf = (entry: RosterDay | undefined): Rostered => (!entry ? null : entry.shift ? "WORK" : "OFF");
