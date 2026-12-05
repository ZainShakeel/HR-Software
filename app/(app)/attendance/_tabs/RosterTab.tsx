import Link from "next/link";
import { CalendarRange, ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "@/lib/db";
import type { Session } from "@/lib/session";
import { isAdmin } from "@/lib/permissions";
import { addDays, dow, fmtDate, parseDate, today, ymd } from "@/lib/dates";
import { cn } from "@/lib/format";
import { Button, buttonClass, EmptyState, FilterBar, Input, Section, Select } from "@/components/ui";
import { ActionButton } from "@/components/ui/client";
import { getDefaultShift } from "@/lib/attendance/engine";
import { clearWeek, copyPreviousWeek, saveRoster } from "../roster-actions";
import { RosterGrid, type GridDay } from "./RosterGrid";
import type { SP } from "./shared";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TONES = ["border-sky-300 bg-sky-50 text-sky-800", "border-violet-300 bg-violet-50 text-violet-800", "border-emerald-300 bg-emerald-50 text-emerald-800", "border-amber-300 bg-amber-50 text-amber-900", "border-rose-300 bg-rose-50 text-rose-800", "border-teal-300 bg-teal-50 text-teal-800"];
const PAGE = 25;

/**
 * Weekly shift roster. Admins edit it; managers see their team; employees see their own week.
 * `scope` is null for admins (whole company), a list of ids for managers, and the person's own id for employees.
 */
export async function RosterTab({ s, sp, scope }: { s: Session; sp: SP; scope: string[] | null }) {
  const tz = s.company.timezone, now = today(tz);
  const admin = isAdmin(s);
  // Weeks run Monday to Sunday.
  const asked = sp.week ? parseDate(sp.week) : null;
  const base = asked && !Number.isNaN(asked.getTime()) ? asked : now;
  const start = addDays(base, -((dow(base) + 6) % 7)), end = addDays(start, 6);
  const week = ymd(start);
  const page = Math.max(1, Number(sp.page) || 1);
  const q = (sp.q ?? "").trim();

  const where = {
    companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] as ("PROBATION" | "ACTIVE" | "NOTICE_PERIOD")[] },
    ...(scope ? { id: { in: scope } } : {}),
    ...(sp.dept ? { departmentId: sp.dept } : {}),
    ...(q ? { OR: [{ firstName: { contains: q, mode: "insensitive" as const } }, { lastName: { contains: q, mode: "insensitive" as const } }, { code: { contains: q, mode: "insensitive" as const } }] } : {}),
  };
  const [total, employees, shifts, departments, settings, holidays, fallback] = await Promise.all([
    db.employee.count({ where }),
    db.employee.findMany({ where, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], skip: (page - 1) * PAGE, take: PAGE, select: { id: true, firstName: true, lastName: true, code: true, branchId: true, department: { select: { name: true } }, shift: { select: { name: true } } } }),
    db.shift.findMany({ where: { companyId: s.companyId, isActive: true }, orderBy: { startTime: "asc" } }),
    admin ? db.department.findMany({ where: { companyId: s.companyId }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    db.companySettings.findUnique({ where: { companyId: s.companyId }, select: { weekendDays: true } }),
    db.holiday.findMany({ where: { companyId: s.companyId, date: { gte: start, lte: end }, branchId: null }, select: { date: true, name: true } }),
    getDefaultShift(s.companyId),
  ]);
  const entries = await db.rosterEntry.findMany({ where: { companyId: s.companyId, employeeId: { in: employees.map((e) => e.id) }, date: { gte: start, lte: end } }, select: { employeeId: true, date: true, shiftId: true } });
  const byKey = new Map(entries.map((r) => [`${r.employeeId}|${ymd(r.date)}`, r.shiftId]));
  const weekend = new Set(settings?.weekendDays ?? [0, 6]);
  const days: GridDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(start, i);
    return { ymd: ymd(d), top: DAYS[dow(d)]!, num: d.getUTCDate(), past: d < now, today: d.getTime() === now.getTime(), weekend: weekend.has(dow(d)), holiday: holidays.find((h) => ymd(h.date) === ymd(d))?.name ?? null };
  });
  const shiftView = shifts.map((x, i) => ({ id: x.id, label: `${x.name} (${x.startTime}-${x.endTime})`, short: x.name, time: `${x.startTime}-${x.endTime}`, tone: TONES[i % TONES.length]! }));
  const link = (w: Date) => { const p = new URLSearchParams({ tab: "roster", week: ymd(w) }); if (sp.dept) p.set("dept", sp.dept); if (q) p.set("q", q); return `/attendance?${p}`; };
  const pages = Math.ceil(total / PAGE);
  const pageLink = (n: number) => { const p = new URLSearchParams({ tab: "roster", week, page: String(n) }); if (sp.dept) p.set("dept", sp.dept); if (q) p.set("q", q); return `/attendance?${p}`; };
  const rows = employees.map((e) => ({
    id: e.id, name: `${e.firstName} ${e.lastName}`.trim(), sub: [e.code, e.department?.name].filter(Boolean).join(" · "), usual: e.shift?.name ?? fallback.name,
    values: Object.fromEntries(days.map((d) => { const v = byKey.get(`${e.id}|${d.ymd}`); return [d.ymd, v === undefined ? "" : v === null ? "OFF" : v]; })),
  }));

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link href={link(addDays(start, -7))} aria-label="Previous week" className={buttonClass("outline", "sm")}><ChevronLeft className="h-4 w-4" /></Link>
          <div className="min-w-52 text-center text-sm font-semibold text-ink">{fmtDate(start)} to {fmtDate(end)}</div>
          <Link href={link(addDays(start, 7))} aria-label="Next week" className={buttonClass("outline", "sm")}><ChevronRight className="h-4 w-4" /></Link>
          {week !== ymd(addDays(now, -((dow(now) + 6) % 7))) && <Link href={link(now)} className={buttonClass("ghost", "sm")}>This week</Link>}
        </div>
        {(admin || (scope && scope.length > 1)) && (
          <FilterBar action="/attendance">
            <input type="hidden" name="tab" value="roster" /><input type="hidden" name="week" value={week} />
            <Input name="q" defaultValue={q} placeholder="Search name or code" className="w-48" aria-label="Search" />
            {admin && <Select name="dept" defaultValue={sp.dept ?? ""} className="w-44" aria-label="Department"><option value="">All departments</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select>}
            <Button type="submit" variant="outline">Filter</Button>
          </FilterBar>
        )}
      </div>

      <Section padded={false} title="Shift roster"
        description={admin ? "Set a different shift or a day off for any date. Dates you leave on Usual follow the employee's normal shift and the company weekend." : "Your shifts for the week. Dates marked Usual follow your normal shift."}
        actions={admin && shifts.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <ActionButton action={copyPreviousWeek.bind(null, week)} variant="outline" confirm="Copy last week's roster into this week for everyone? Entries already set this week on the same dates are replaced.">Copy previous week</ActionButton>
            <ActionButton action={clearWeek.bind(null, week)} variant="ghost" confirm="Clear this week's roster from today onward? Everyone goes back to their usual shift.">Clear week</ActionButton>
          </div>
        ) : undefined}>
        {shifts.length === 0 ? <EmptyState icon={<CalendarRange />} title="No shifts yet" description={admin ? "Create your shifts first in Settings, Attendance & shifts. Then you can roster people on them." : "Your company has not set up shifts yet."} />
          : rows.length === 0 ? <EmptyState icon={<CalendarRange />} title="No employees found" description="Try a different search or department." />
          : admin ? <RosterGrid key={`${week}|${page}|${sp.dept ?? ""}|${q}|${entries.length}`} action={saveRoster.bind(null, week)} days={days} rows={rows} shifts={shiftView} />
          : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead><tr>
                  <th className="sticky left-0 z-10 min-w-44 border-b border-line bg-canvas px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-muted">Employee</th>
                  {days.map((d) => <th key={d.ymd} className={cn("min-w-28 border-b border-line px-2 py-2 text-center text-[12px] font-medium", d.today ? "bg-brand-50 text-brand-700" : "bg-canvas/60 text-muted")}><div>{d.top} <span className="text-ink">{d.num}</span></div><div className="text-[10.5px] font-normal">{d.holiday ? "Holiday" : d.today ? "Today" : " "}</div></th>)}
                </tr></thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="sticky left-0 z-10 bg-white px-4 py-2"><div className="max-w-44 truncate text-[13px] font-medium text-ink">{r.name}</div><div className="max-w-44 truncate text-[11px] text-muted">{r.sub}</div></td>
                      {days.map((d) => {
                        const v = r.values[d.ymd]!, sh = shiftView.find((x) => x.id === v);
                        return (
                          <td key={d.ymd} className="p-1.5 text-center">
                            {d.holiday && !sh ? <span className="inline-block rounded-lg bg-amber-50 px-2 py-1.5 text-[12px] font-medium text-amber-800">Holiday</span>
                              : sh ? <span className={cn("inline-block rounded-lg border px-2 py-1 text-[12px] font-medium", sh.tone)}>{sh.short}<span className="block text-[10.5px] font-normal opacity-80">{sh.time}</span></span>
                              : v === "OFF" || d.weekend ? <span className="inline-block rounded-lg bg-slate-100 px-2 py-1.5 text-[12px] font-medium text-slate-600">Off</span>
                              : <span className="inline-block rounded-lg px-2 py-1.5 text-[12px] text-muted">{r.usual}</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted">
            <span>Page {page} of {pages} · {total} employees</span>
            <span className="flex gap-2">
              {page > 1 && <Link href={pageLink(page - 1)} className={buttonClass("outline", "sm")}>Previous</Link>}
              {page < pages && <Link href={pageLink(page + 1)} className={buttonClass("outline", "sm")}>Next</Link>}
            </span>
          </div>
        )}
      </Section>
    </div>
  );
}
