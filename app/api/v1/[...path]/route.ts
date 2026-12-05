/**
 * Public REST API for a company's own data. Base path: /api/v1
 * Authenticate with a key from Settings -> Integrations:  Authorization: Bearer nx_live_...
 *
 *   GET /employees?status=&page=&limit=          scope employees:read
 *   GET /employees/{id}                          scope employees:read
 *   GET /attendance?from=YYYY-MM-DD&to=&employeeId=&page=&limit=   scope attendance:read
 *   GET /leave-requests?status=&from=&to=&page=&limit=             scope leave:read
 *   GET /departments   GET /designations   GET /branches           scope org:read
 *
 *   POST /attendance/punches   { punches: [{ employee, time }] }    scope attendance:write
 *        employee = Biometric ID or employee code; time = ISO time with offset, or "YYYY-MM-DD HH:mm" in the company timezone
 *
 * Lists return { data, page, limit, total }. Salary and other payroll figures are not exposed.
 */
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { authenticateApiKey, overLimit, type ApiCaller, type ApiScope } from "@/lib/api-keys";
import { parseDate, timeInTz, ymd } from "@/lib/dates";
import { fullName } from "@/lib/format";
import { deviceTime, recordDevicePunches } from "@/lib/attendance/device";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: number, code: string, message: string) => json({ error: { code, message } }, status);

function paging(q: URLSearchParams) {
  const limit = Math.min(200, Math.max(1, Math.floor(Number(q.get("limit"))) || 50));
  const page = Math.max(1, Math.floor(Number(q.get("page"))) || 1);
  return { limit, page, skip: (page - 1) * limit };
}

const employeeOut = (e: { id: string; code: string; firstName: string; lastName: string; email: string; phone: string | null; status: string; employmentType: string; workMode: string; joinDate: Date; exitDate: Date | null; department: { name: string } | null; designation: { title: string } | null; branch: { name: string } | null; manager: { id: string; firstName: string; lastName: string } | null }) => ({
  id: e.id, code: e.code, firstName: e.firstName, lastName: e.lastName, name: fullName(e), email: e.email, phone: e.phone, status: e.status, employmentType: e.employmentType, workMode: e.workMode,
  joinDate: ymd(e.joinDate), exitDate: e.exitDate ? ymd(e.exitDate) : null, department: e.department?.name ?? null, designation: e.designation?.title ?? null, branch: e.branch?.name ?? null,
  manager: e.manager ? { id: e.manager.id, name: fullName(e.manager) } : null,
});
const employeeSelect = { id: true, code: true, firstName: true, lastName: true, email: true, phone: true, status: true, employmentType: true, workMode: true, joinDate: true, exitDate: true, department: { select: { name: true } }, designation: { select: { title: true } }, branch: { select: { name: true } }, manager: { select: { id: true, firstName: true, lastName: true } } } as const;

async function handle(req: Request, path: string[], c: ApiCaller): Promise<Response> {
  const q = new URL(req.url).searchParams;
  const need = (scope: ApiScope) => (c.scopes.includes(scope) ? null : fail(403, "missing_scope", `This key does not have the ${scope} permission.`));
  const range = () => {
    const from = q.get("from") ? parseDate(q.get("from")) : null, to = q.get("to") ? parseDate(q.get("to")) : null;
    if ((q.get("from") && !from) || (q.get("to") && !to)) return null;
    return { from, to };
  };
  const [a, b] = path;

  if (a === "employees" && !b) {
    const no = need("employees:read"); if (no) return no;
    const { limit, page, skip } = paging(q);
    const status = q.get("status");
    const where: Prisma.EmployeeWhereInput = { companyId: c.companyId, ...(status ? { status: status.toUpperCase() as Prisma.EmployeeWhereInput["status"] } : {}) };
    const [rows, total] = await Promise.all([db.employee.findMany({ where, select: employeeSelect, orderBy: { code: "asc" }, skip, take: limit }), db.employee.count({ where })]);
    return json({ data: rows.map(employeeOut), page, limit, total });
  }
  if (a === "employees" && b) {
    const no = need("employees:read"); if (no) return no;
    const e = await db.employee.findFirst({ where: { id: b, companyId: c.companyId }, select: employeeSelect });
    return e ? json({ data: employeeOut(e) }) : fail(404, "not_found", "No employee with this id.");
  }
  if (a === "attendance" && !b) {
    const no = need("attendance:read"); if (no) return no;
    const r = range(); if (!r) return fail(400, "invalid_date", "Dates must be written as YYYY-MM-DD.");
    const { limit, page, skip } = paging(q);
    const where: Prisma.AttendanceWhereInput = { companyId: c.companyId, ...(q.get("employeeId") ? { employeeId: q.get("employeeId")! } : {}), ...(r.from || r.to ? { date: { ...(r.from ? { gte: r.from } : {}), ...(r.to ? { lte: r.to } : {}) } } : {}) };
    const [rows, total] = await Promise.all([
      db.attendance.findMany({ where, orderBy: [{ date: "desc" }, { employeeId: "asc" }], skip, take: limit, include: { employee: { select: { code: true, firstName: true, lastName: true } } } }),
      db.attendance.count({ where }),
    ]);
    return json({
      data: rows.map((x) => ({ id: x.id, date: ymd(x.date), employeeId: x.employeeId, employeeCode: x.employee.code, employeeName: fullName(x.employee), status: x.status,
        checkIn: x.checkIn?.toISOString() ?? null, checkOut: x.checkOut?.toISOString() ?? null, checkInLocal: x.checkIn ? timeInTz(x.checkIn, c.timezone) : null, checkOutLocal: x.checkOut ? timeInTz(x.checkOut, c.timezone) : null,
        workedMinutes: x.workedMinutes, lateMinutes: x.lateMinutes, overtimeMinutes: x.overtimeMinutes, workMode: x.workMode, source: x.source })),
      page, limit, total, timezone: c.timezone,
    });
  }
  if (a === "leave-requests" && !b) {
    const no = need("leave:read"); if (no) return no;
    const r = range(); if (!r) return fail(400, "invalid_date", "Dates must be written as YYYY-MM-DD.");
    const { limit, page, skip } = paging(q);
    const status = q.get("status");
    const where: Prisma.LeaveRequestWhereInput = { companyId: c.companyId, ...(status ? { status: status.toUpperCase() as Prisma.LeaveRequestWhereInput["status"] } : {}), ...(r.from ? { endDate: { gte: r.from } } : {}), ...(r.to ? { startDate: { lte: r.to } } : {}) };
    const [rows, total] = await Promise.all([
      db.leaveRequest.findMany({ where, orderBy: { startDate: "desc" }, skip, take: limit, include: { leaveType: { select: { name: true, isPaid: true } }, employee: { select: { code: true, firstName: true, lastName: true } } } }),
      db.leaveRequest.count({ where }),
    ]);
    return json({ data: rows.map((x) => ({ id: x.id, employeeId: x.employeeId, employeeCode: x.employee.code, employeeName: fullName(x.employee), leaveType: x.leaveType.name, paid: x.leaveType.isPaid, startDate: ymd(x.startDate), endDate: ymd(x.endDate), days: x.days, halfDay: x.isHalfDay, status: x.status, createdAt: x.createdAt.toISOString() })), page, limit, total });
  }
  if ((a === "departments" || a === "designations" || a === "branches") && !b) {
    const no = need("org:read"); if (no) return no;
    if (a === "departments") return json({ data: await db.department.findMany({ where: { companyId: c.companyId }, orderBy: { name: "asc" }, select: { id: true, name: true } }) });
    if (a === "designations") return json({ data: await db.designation.findMany({ where: { companyId: c.companyId }, orderBy: { title: "asc" }, select: { id: true, title: true } }) });
    return json({ data: await db.branch.findMany({ where: { companyId: c.companyId }, orderBy: { name: "asc" }, select: { id: true, name: true, city: true } }) });
  }
  return fail(404, "not_found", "Unknown endpoint. See Settings -> Integrations for the list.");
}

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  try {
    const caller = await authenticateApiKey(req);
    if (!caller) return fail(401, "unauthorized", "Send a valid API key: Authorization: Bearer nx_live_...");
    if (overLimit(caller.keyId)) return fail(429, "rate_limited", "Too many requests. The limit is 120 per minute per key.");
    return await handle(req, (await ctx.params).path, caller);
  } catch (e) {
    console.error("[api v1]", e);
    return fail(500, "server_error", "Something went wrong. Please try again.");
  }
}

export async function POST(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  try {
    const caller = await authenticateApiKey(req);
    if (!caller) return fail(401, "unauthorized", "Send a valid API key: Authorization: Bearer nx_live_...");
    if (overLimit(caller.keyId)) return fail(429, "rate_limited", "Too many requests. The limit is 120 per minute per key.");
    const path = (await ctx.params).path.join("/");
    if (path !== "attendance/punches") return fail(404, "not_found", "Unknown endpoint. See Settings -> Integrations for the list.");
    if (!caller.scopes.includes("attendance:write")) return fail(403, "missing_scope", "This key does not have the attendance:write permission.");
    const body = (await req.json().catch(() => null)) as { punches?: { employee?: unknown; time?: unknown }[] } | null;
    if (!body || !Array.isArray(body.punches) || body.punches.length === 0) return fail(400, "invalid_body", 'Send { "punches": [{ "employee": "EMP-0009", "time": "2026-12-05 09:02" }] }.');
    if (body.punches.length > 2000) return fail(400, "too_many", "Send at most 2000 punches in one request.");
    const punches = [], rejected: string[] = [];
    for (const p of body.punches) {
      const id = typeof p.employee === "string" || typeof p.employee === "number" ? String(p.employee).trim() : "";
      const raw = typeof p.time === "string" ? p.time.trim() : "";
      // A time with an offset (2026-12-05T09:02:00+05:00 or ...Z) is exact; without one it is the company's local time.
      const at = /([zZ]|[+-]\d{2}:?\d{2})$/.test(raw) ? new Date(raw) : deviceTime(raw, caller.timezone);
      if (id && at && !Number.isNaN(at.getTime())) punches.push({ id, at }); else rejected.push(JSON.stringify(p).slice(0, 80));
    }
    const r = await recordDevicePunches(caller.companyId, punches);
    return json({ received: body.punches.length, accepted: punches.length, daysUpdated: r.days, unknownEmployees: r.unknownIds, skipped: r.skipped, rejected: rejected.slice(0, 20) });
  } catch (e) {
    console.error("[api v1]", e);
    return fail(500, "server_error", "Something went wrong. Please try again.");
  }
}
