"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { act, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit, notifyEmployees } from "@/lib/notify";
import { addDays, fmtDate, parseDate, today, ymd } from "@/lib/dates";

const weekOf = (text: string) => {
  const d = parseDate(text);
  if (!d || Number.isNaN(d.getTime())) throw new UserError("Choose a valid week.");
  return d;
};
const done = () => { revalidatePath("/attendance"); revalidatePath("/dashboard"); };

/**
 * Saves the roster cells of the employees shown on the page for one week.
 * Field names: c|<employeeId>|<YYYY-MM-DD>; value "" = usual shift, "OFF" = day off, otherwise a shift id.
 * Past dates are never changed, so attendance that was already worked out stays as it is.
 */
export async function saveRoster(week: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const start = weekOf(week), end = addDays(start, 6), now = today(s.company.timezone);
    const cells: { employeeId: string; day: Date; value: string }[] = [];
    for (const [k, v] of fd.entries()) {
      if (!k.startsWith("c|") || typeof v !== "string") continue;
      const [, employeeId, date] = k.split("|");
      const day = date ? parseDate(date) : null;
      if (!employeeId || !day || Number.isNaN(day.getTime()) || day < start || day > end || day < now) continue;
      cells.push({ employeeId, day, value: v });
    }
    if (cells.length === 0) throw new UserError("There is nothing to save for this week.");
    const empIds = [...new Set(cells.map((c) => c.employeeId))];
    const [employees, shifts, existing] = await Promise.all([
      db.employee.findMany({ where: { companyId: s.companyId, id: { in: empIds } }, select: { id: true } }),
      db.shift.findMany({ where: { companyId: s.companyId, isActive: true }, select: { id: true } }),
      db.rosterEntry.findMany({ where: { companyId: s.companyId, employeeId: { in: empIds }, date: { gte: start, lte: end } } }),
    ]);
    const okEmp = new Set(employees.map((e) => e.id)), okShift = new Set(shifts.map((x) => x.id));
    const have = new Map(existing.map((r) => [`${r.employeeId}|${ymd(r.date)}`, r]));
    const changed = new Set<string>();
    let n = 0;
    for (const c of cells) {
      if (!okEmp.has(c.employeeId)) continue;
      const cur = have.get(`${c.employeeId}|${ymd(c.day)}`);
      if (c.value === "") {
        if (cur) { await db.rosterEntry.delete({ where: { id: cur.id } }); changed.add(c.employeeId); n++; }
        continue;
      }
      const shiftId = c.value === "OFF" ? null : c.value;
      if (shiftId && !okShift.has(shiftId)) throw new UserError("One of the chosen shifts no longer exists. Refresh the page and try again.");
      if (cur && cur.shiftId === shiftId) continue;
      await db.rosterEntry.upsert({
        where: { employeeId_date: { employeeId: c.employeeId, date: c.day } },
        update: { shiftId }, create: { companyId: s.companyId, employeeId: c.employeeId, date: c.day, shiftId },
      });
      changed.add(c.employeeId); n++;
    }
    if (n === 0) return "No changes to save";
    await notifyEmployees([...changed], { title: "Your shift roster was updated", body: `Check your shifts for the week of ${fmtDate(start)}.`, link: `/attendance?tab=roster&week=${ymd(start)}` });
    await audit(s, "UPDATE", "Roster", null, `Updated the shift roster for the week of ${fmtDate(start)} (${n} change${n === 1 ? "" : "s"}, ${changed.size} employee${changed.size === 1 ? "" : "s"})`);
    done();
    return `Roster saved: ${n} change${n === 1 ? "" : "s"} for ${changed.size} employee${changed.size === 1 ? "" : "s"}`;
  });
}

/** Copies the previous week's roster into this week (same weekdays) for the whole company. Past dates are skipped. */
export async function copyPreviousWeek(week: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const start = weekOf(week), end = addDays(start, 6), now = today(s.company.timezone);
    const prev = await db.rosterEntry.findMany({ where: { companyId: s.companyId, date: { gte: addDays(start, -7), lte: addDays(start, -1) }, employee: { status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] } } } });
    if (prev.length === 0) throw new UserError("The previous week has no roster to copy.");
    const changed = new Set<string>();
    let n = 0;
    for (const p of prev) {
      const day = addDays(p.date, 7);
      if (day < now || day > end) continue;
      await db.rosterEntry.upsert({
        where: { employeeId_date: { employeeId: p.employeeId, date: day } },
        update: { shiftId: p.shiftId }, create: { companyId: s.companyId, employeeId: p.employeeId, date: day, shiftId: p.shiftId },
      });
      changed.add(p.employeeId); n++;
    }
    if (n === 0) throw new UserError("Nothing was copied: the remaining days of this week are in the past.");
    await notifyEmployees([...changed], { title: "Your shift roster was updated", body: `Check your shifts for the week of ${fmtDate(start)}.`, link: `/attendance?tab=roster&week=${ymd(start)}` });
    await audit(s, "UPDATE", "Roster", null, `Copied the previous week's roster to the week of ${fmtDate(start)} (${n} entries)`);
    done();
    return `Copied ${n} roster entr${n === 1 ? "y" : "ies"} from the previous week`;
  });
}

/** Removes this week's roster entries from today onward: everyone goes back to their usual shift. */
export async function clearWeek(week: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const start = weekOf(week), end = addDays(start, 6), now = today(s.company.timezone);
    const from = start < now ? now : start;
    const r = await db.rosterEntry.deleteMany({ where: { companyId: s.companyId, date: { gte: from, lte: end } } });
    if (r.count === 0) return "This week has no roster entries to clear";
    await audit(s, "DELETE", "Roster", null, `Cleared the shift roster for the week of ${fmtDate(start)} (${r.count} entries)`);
    done();
    return `Cleared ${r.count} roster entr${r.count === 1 ? "y" : "ies"}. Everyone follows their usual shift.`;
  });
}
