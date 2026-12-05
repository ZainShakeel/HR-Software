/**
 * API for the NexHR mobile app (React Native). Base path: /api/mobile/v1
 *
 *   POST auth/login                 { email, password, code? }     -> { token, user }   (401 + twoStep:true when a code is needed)
 *   POST auth/change-password       { current, next }
 *   GET  me                                                         -> profile
 *   GET  home                                                       -> punch card, balances, counts, latest announcements
 *   POST attendance/check-in        { lat?, lng? }
 *   POST attendance/check-out       { lat?, lng? }
 *   GET  attendance?month=YYYY-MM                                   -> days + summary
 *   GET  leave                                                      -> balances, leave types, my requests
 *   POST leave                      { leaveTypeId, startDate, endDate, isHalfDay, reason }
 *   POST leave/:id/cancel
 *   GET  payslips                                                   -> list
 *   GET  payslips/:id                                               -> one payslip with lines
 *   GET  notifications              POST notifications/read
 *   GET  attendance/requests                                        -> my missed punch / WFH requests + monthly limits
 *   POST attendance/requests        { type, date, inTime?, outTime?, reason }     POST attendance/requests/:id/cancel
 *   GET  roster                                                     -> my shifts for the next 14 days
 *   GET  requests                                                   -> { types, mine, toApprove }
 *   POST requests                   { typeId, details, startDate?, endDate?, amount?, extra? }
 *   POST requests/:id/cancel        POST requests/:id/decide { approve, note? }
 *   POST push/register              { token, platform }            POST push/unregister { token }
 *   GET  announcements
 *   GET  approvals                  (managers and admins)           -> pending leave requests
 *   POST approvals/leave/:id        { approve, note? }
 *   GET  team/today                 (managers and admins)           -> who is in, late, on leave, absent
 *
 * Every route except auth/login needs `Authorization: Bearer <token>`. Business rules live in the same services
 * the web app uses (lib/attendance/engine, lib/leave/service), so both always behave the same.
 */
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { UserError } from "@/lib/action";
import type { Session } from "@/lib/session";
import { createMobileToken, mobileSession } from "@/lib/mobile/auth";
import { checkSecondStep } from "@/lib/two-step";
import { registerPushToken } from "@/lib/push";
import { cancelAttendanceRequest, submitAttendanceRequest } from "@/lib/attendance/requests";
import { loadRoster, rosterKey } from "@/lib/attendance/roster";
import { allowedPerMonth, LIMIT_PUNCH, LIMIT_WFH } from "@/lib/limits";
import { cancelOwnRequest, createRequest, decidableWhere, decideStaffRequest } from "@/lib/requests";
import { getTeamIds, isAdmin, isManager } from "@/lib/permissions";
import { checkIn, checkOut, getDefaultShift, getPunchState } from "@/lib/attendance/engine";
import { getDayMatrix, summarize, DAY_LABEL } from "@/lib/calendar";
import { applyLeave, cancelLeave, decideLeave } from "@/lib/leave/service";
import { ensureBalancesWithCarry, getLeaveContext, pendingByType } from "@/lib/leave/balances";
import { availableOf, leaveYearOf } from "@/lib/leave-balances";
import { monthName, monthRange, parseDate, timeInTz, today, ymd } from "@/lib/dates";
import { fullName } from "@/lib/format";
import { fileUrl } from "@/lib/files";
import { visibleAnnouncementsWhere } from "@/components/announcements/query";

export const dynamic = "force-dynamic";

// The app is not a browser page of this site: allow any origin. No cookies are involved, only bearer tokens.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400" };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { ...CORS, "Cache-Control": "no-store" } });
const fail = (error: string, status = 400) => json({ error }, status);

class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
type Body = Record<string, unknown>;
const text = (b: Body, k: string) => (typeof b[k] === "string" ? (b[k] as string).trim() : "");
const coord = (b: Body, k: string) => (typeof b[k] === "number" && Number.isFinite(b[k]) ? (b[k] as number) : null);

/** Sign-in attempts per address, to slow down password guessing. */
const attempts = new Map<string, number[]>();
function tooMany(key: string, max = 10, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now); attempts.set(key, recent);
  if (attempts.size > 5000) for (const [k, v] of attempts) if (!v.some((t) => now - t < windowMs)) attempts.delete(k);
  return recent.length > max;
}

async function needManager(s: Session) {
  if (isAdmin(s) || s.role === "MANAGER" || (await isManager(s))) return;
  throw new HttpError(403, "This is only available to managers.");
}
/** Employees whose requests the session may decide: everyone for admins, the reporting line for managers. */
async function manageable(s: Session): Promise<string[] | "all"> { return isAdmin(s) ? "all" : getTeamIds(s); }

async function profile(s: Session) {
  const [e, manager] = await Promise.all([
    s.employeeId ? db.employee.findFirst({
      where: { id: s.employeeId, companyId: s.companyId },
      select: { code: true, firstName: true, lastName: true, phone: true, joinDate: true, avatarFileId: true, designation: { select: { title: true } }, department: { select: { name: true } }, branch: { select: { name: true } }, manager: { select: { firstName: true, lastName: true } } },
    }) : null,
    isManager(s),
  ]);
  return {
    id: s.userId, name: s.name, email: s.email, role: s.role, mustChangePassword: s.mustChangePassword,
    canApprove: isAdmin(s) || s.role === "MANAGER" || manager,
    company: { name: s.company.name, currency: s.company.currency, timezone: s.company.timezone },
    employee: e ? {
      code: e.code, name: fullName(e), phone: e.phone, joinDate: ymd(e.joinDate), designation: e.designation?.title ?? null, department: e.department?.name ?? null,
      branch: e.branch?.name ?? null, manager: e.manager ? fullName(e.manager) : null, avatarUrl: fileUrl(e.avatarFileId),
    } : null,
  };
}

async function punchCard(s: Session) {
  const st = await getPunchState(s);
  if (!st) return null;
  const tz = s.company.timezone;
  return {
    phase: st.phase, date: ymd(st.day), isOffDay: st.isOffDay,
    shift: { name: st.shift.name, start: st.shift.startTime, end: st.shift.endTime },
    checkIn: st.row?.checkIn ? timeInTz(st.row.checkIn, tz) : null, checkOut: st.row?.checkOut ? timeInTz(st.row.checkOut, tz) : null,
    checkInAt: st.row?.checkIn?.toISOString() ?? null, workedMinutes: st.row?.workedMinutes ?? 0, lateMinutes: st.row?.lateMinutes ?? 0, status: st.row?.status ?? null,
    // The server decides; this only tells the app whether to ask for the location first.
    needsLocation: st.employee.hasGeofence && st.employee.geofenceMode !== "EXEMPT", branch: st.employee.branchName,
  };
}

async function leaveOverview(s: Session) {
  if (!s.employeeId) return { year: null, balances: [], types: [], requests: [] };
  const tz = s.company.timezone;
  const ctx = await getLeaveContext(s.companyId, tz);
  const year = leaveYearOf(today(tz), ctx.startMonth);
  await ensureBalancesWithCarry(s.companyId, s.employeeId, year, tz);
  const [balances, pending, requests] = await Promise.all([
    db.leaveBalance.findMany({ where: { employeeId: s.employeeId, year, leaveType: { isActive: true } }, include: { leaveType: true }, orderBy: { leaveType: { name: "asc" } } }),
    pendingByType(s.employeeId, year, ctx.startMonth),
    db.leaveRequest.findMany({ where: { employeeId: s.employeeId, companyId: s.companyId }, include: { leaveType: { select: { name: true, color: true } } }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  return {
    year,
    balances: balances.map((b) => ({ leaveTypeId: b.leaveTypeId, name: b.leaveType.name, color: b.leaveType.color, isPaid: b.leaveType.isPaid, total: b.allocated + b.carried + b.adjusted, used: b.used, pending: pending.get(b.leaveTypeId) ?? 0, available: availableOf(b) })),
    types: balances.map((b) => ({ id: b.leaveTypeId, name: b.leaveType.name, allowHalfDay: b.leaveType.allowHalfDay, requiresAttachment: b.leaveType.requiresAttachment })),
    requests: requests.map((r) => ({ id: r.id, type: r.leaveType.name, color: r.leaveType.color, startDate: ymd(r.startDate), endDate: ymd(r.endDate), days: r.days, isHalfDay: r.isHalfDay, reason: r.reason, status: r.status, decidedBy: r.decidedByName, decisionNote: r.decisionNote, createdAt: r.createdAt.toISOString() })),
  };
}

async function handle(req: Request, path: string[]): Promise<Response> {
  const route = `${req.method} ${path.join("/")}`;
  const body: Body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

  if (route === "POST auth/login") {
    const email = text(body, "email").toLowerCase(), password = text(body, "password");
    if (!email || !password) return fail("Enter your e-mail and password.");
    const who = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() || "local";
    if (tooMany(`${who}:${email}`)) return fail("Too many attempts. Please wait a few minutes and try again.", 429);
    const user = await db.user.findUnique({ where: { email }, include: { company: { select: { status: true } } } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return fail("Incorrect e-mail or password.", 401);
    if (!user.isActive) return fail("This account has been deactivated. Please contact your HR team.", 403);
    if (user.role === "SUPER_ADMIN" || !user.company) return fail("The app is for company accounts. Use the website for the admin console.", 403);
    if (user.company.status === "SUSPENDED" || user.company.status === "CANCELLED") return fail("Your company's workspace is not active. Please contact your HR team.", 403);
    if (user.totpEnabled) {
      // Two-step verification: the app sends the code in a second request together with the e-mail and password.
      const code = text(body, "code");
      if (!code) return json({ error: "Enter the 6-digit code from your authenticator app.", twoStep: true }, 401);
      const r = await checkSecondStep(user.id, code);
      if (r === "locked") return json({ error: "Too many wrong codes. Wait ten minutes and try again.", twoStep: true }, 429);
      if (r === "wrong") return json({ error: "That code is not right. Enter the current code from your authenticator app, or a recovery code.", twoStep: true }, 401);
    }
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const token = await createMobileToken(user.id);
    const s = await mobileSession(new Request(req.url, { headers: { authorization: `Bearer ${token}` } }));
    return json({ token, user: s ? await profile(s) : null });
  }

  const s = await mobileSession(req);
  if (!s) return fail("Please sign in again.", 401);
  const tz = s.company.timezone;

  switch (route) {
    case "GET me": return json(await profile(s));

    case "POST auth/change-password": {
      const current = text(body, "current"), next = text(body, "next");
      if (next.length < 8) throw new UserError("The new password must be at least 8 characters.");
      const u = await db.user.findUnique({ where: { id: s.userId }, select: { passwordHash: true } });
      if (!u || !(await bcrypt.compare(current, u.passwordHash))) throw new UserError("Your current password is not correct.");
      await db.user.update({ where: { id: s.userId }, data: { passwordHash: await bcrypt.hash(next, 10), mustChangePassword: false } });
      return json({ message: "Password changed" });
    }

    case "GET home": {
      const now = new Date();
      const team = await manageable(s);
      const canApprove = isAdmin(s) || s.role === "MANAGER" || (team !== "all" && team.length > 0);
      const [card, leave, unread, approvals, announcements] = await Promise.all([
        punchCard(s), leaveOverview(s),
        db.notification.count({ where: { userId: s.userId, readAt: null } }),
        canApprove ? db.leaveRequest.count({ where: { companyId: s.companyId, status: "PENDING", ...(team === "all" ? {} : { employeeId: { in: team } }), NOT: s.employeeId ? { employeeId: s.employeeId } : undefined } }) : 0,
        db.announcement.findMany({ where: await visibleAnnouncementsWhere(s, now), orderBy: [{ pinned: "desc" }, { publishAt: "desc" }], take: 3, select: { id: true, title: true, body: true, pinned: true, publishAt: true } }),
      ]);
      return json({
        today: ymd(today(tz)), punch: card, balances: leave.balances, unreadNotifications: unread, pendingApprovals: approvals, canApprove,
        announcements: announcements.map((a) => ({ id: a.id, title: a.title, body: a.body, pinned: a.pinned, publishedAt: a.publishAt.toISOString() })),
      });
    }

    case "POST attendance/check-in": { const r = await checkIn(s, { lat: coord(body, "lat"), lng: coord(body, "lng") }); return json({ message: r.message, punch: await punchCard(s) }); }
    case "POST attendance/check-out": { const r = await checkOut(s, { lat: coord(body, "lat"), lng: coord(body, "lng") }); return json({ message: r.message, punch: await punchCard(s) }); }

    case "GET attendance": {
      if (!s.employeeId) return json({ month: null, days: [], summary: null });
      const m = /^(\d{4})-(\d{2})$/.exec(new URL(req.url).searchParams.get("month") ?? "");
      const now = today(tz);
      const year = m ? Number(m[1]) : now.getUTCFullYear(), month = m ? Number(m[2]) : now.getUTCMonth() + 1;
      if (month < 1 || month > 12) throw new UserError("Invalid month.");
      const { start, end } = monthRange(year, month);
      const to = end > now ? now : end; // nothing to show for days that have not happened
      const days = start > now ? [] : (await getDayMatrix(s.companyId, { from: start, to, employeeIds: [s.employeeId] })).get(s.employeeId) ?? [];
      const sum = summarize(days);
      return json({
        month: `${year}-${String(month).padStart(2, "0")}`, label: `${monthName(month)} ${year}`,
        days: days.filter((d) => d.employed).map((d) => ({
          date: d.ymd, code: d.code, label: DAY_LABEL[d.code], holiday: d.holiday, leave: d.leave?.typeName ?? null,
          checkIn: d.attendance?.checkIn ? timeInTz(d.attendance.checkIn, tz) : null, checkOut: d.attendance?.checkOut ? timeInTz(d.attendance.checkOut, tz) : null,
          workedMinutes: d.attendance?.workedMinutes ?? 0, lateMinutes: d.attendance?.lateMinutes ?? 0,
        })).reverse(),
        summary: { workingDays: sum.workingDays, present: sum.present, late: sum.lateCount, absent: sum.absent, leave: sum.paidLeave + sum.unpaidLeave, workedMinutes: sum.workedMinutes },
      });
    }

    case "GET leave": return json(await leaveOverview(s));

    case "POST leave": {
      if (!s.employeeId) throw new UserError("Your account is not linked to an employee profile.");
      const startDate = parseDate(text(body, "startDate"));
      const isHalfDay = body.isHalfDay === true;
      const endDate = isHalfDay ? startDate : parseDate(text(body, "endDate"));
      if (!startDate || !endDate) throw new UserError("Please choose the dates.");
      const leaveTypeId = text(body, "leaveTypeId"), reason = text(body, "reason");
      if (!leaveTypeId) throw new UserError("Please choose a leave type.");
      if (!reason) throw new UserError("Please write a short reason.");
      const r = await applyLeave(s, { employeeId: s.employeeId, leaveTypeId, startDate, endDate, isHalfDay, reason });
      return json({ message: `Request for ${r.days} day${r.days === 1 ? "" : "s"} sent for approval`, id: r.id });
    }

    case "GET payslips": {
      if (!s.employeeId) return json({ currency: s.company.currency, payslips: [] });
      const slips = await db.payslip.findMany({
        where: { companyId: s.companyId, employeeId: s.employeeId, run: { status: { in: ["APPROVED", "PAID"] } } },
        orderBy: [{ year: "desc" }, { month: "desc" }], take: 60, select: { id: true, month: true, year: true, netPay: true, totalEarnings: true, totalDeductions: true, isPaid: true },
      });
      return json({ currency: s.company.currency, payslips: slips.map((p) => ({ ...p, label: `${monthName(p.month)} ${p.year}` })) });
    }

    case "GET notifications": {
      const items = await db.notification.findMany({ where: { userId: s.userId }, orderBy: { createdAt: "desc" }, take: 60 });
      return json({ notifications: items.map((n) => ({ id: n.id, title: n.title, body: n.body, type: n.type, read: !!n.readAt, createdAt: n.createdAt.toISOString() })) });
    }
    case "GET attendance/requests": {
      // My missed punch / correction / work-from-home requests, and how many are left this month under the company policy.
      if (!s.employeeId) return json({ requests: [], limits: { wfh: null, punch: null } });
      const day = today(tz);
      const { start, end } = monthRange(day.getUTCFullYear(), day.getUTCMonth() + 1);
      const [rows, settings, used] = await Promise.all([
        db.attendanceRequest.findMany({ where: { companyId: s.companyId, employeeId: s.employeeId }, orderBy: { createdAt: "desc" }, take: 30 }),
        db.companySettings.findUnique({ where: { companyId: s.companyId }, select: { wfhDaysPerMonth: true, punchRequestsPerMonth: true } }),
        db.attendanceRequest.groupBy({ by: ["type"], where: { companyId: s.companyId, employeeId: s.employeeId, date: { gte: start, lte: end }, status: { in: ["PENDING", "APPROVED"] } }, _count: { _all: true } }),
      ]);
      const usedOf = (types: string[]) => used.filter((u) => types.includes(u.type)).reduce((a, u) => a + u._count._all, 0);
      const [wfh, punch] = await Promise.all([allowedPerMonth(s.employeeId, LIMIT_WFH, settings?.wfhDaysPerMonth), allowedPerMonth(s.employeeId, LIMIT_PUNCH, settings?.punchRequestsPerMonth)]);
      return json({
        today: ymd(day),
        limits: { wfh: wfh == null ? null : { allowed: wfh, used: usedOf(["WORK_FROM_HOME"]) }, punch: punch == null ? null : { allowed: punch, used: usedOf(["MISSED_PUNCH", "CORRECTION"]) } },
        requests: rows.map((r) => ({ id: r.id, type: r.type, date: ymd(r.date), inTime: r.requestedIn ? timeInTz(r.requestedIn, tz) : null, outTime: r.requestedOut ? timeInTz(r.requestedOut, tz) : null, reason: r.reason, status: r.status, decidedBy: r.decidedByName, decisionNote: r.decisionNote, createdAt: r.createdAt.toISOString() })),
      });
    }
    case "POST attendance/requests":
      return json({ message: await submitAttendanceRequest(s, { type: text(body, "type"), date: text(body, "date"), inTime: text(body, "inTime") || null, outTime: text(body, "outTime") || null, reason: text(body, "reason") }) });

    case "GET roster": {
      // My shifts for the next 14 days: rostered shift or day off, else the usual shift and the company weekend.
      if (!s.employeeId) return json({ days: [] });
      const from = today(tz), to = new Date(from.getTime() + 13 * 86_400_000);
      const [emp, fallback, settings, holidays, roster] = await Promise.all([
        db.employee.findFirst({ where: { id: s.employeeId, companyId: s.companyId }, select: { branchId: true, shift: true } }),
        getDefaultShift(s.companyId),
        db.companySettings.findUnique({ where: { companyId: s.companyId }, select: { weekendDays: true } }),
        db.holiday.findMany({ where: { companyId: s.companyId, date: { gte: from, lte: to } }, select: { date: true, name: true, branchId: true } }),
        loadRoster(s.companyId, from, to, [s.employeeId]),
      ]);
      const usual = emp?.shift ?? fallback;
      const weekend = new Set(settings?.weekendDays ?? [0, 6]);
      const days = [];
      for (let d = from; d <= to; d = new Date(d.getTime() + 86_400_000)) {
        const entry = roster.get(rosterKey(s.employeeId, d));
        const holiday = holidays.find((h) => ymd(h.date) === ymd(d) && (!h.branchId || h.branchId === emp?.branchId));
        const off = entry ? !entry.shift : weekend.has(d.getUTCDay());
        const shift = entry?.shift ?? usual;
        days.push({ date: ymd(d), rostered: !!entry, holiday: holiday?.name ?? null, off: off || (!!holiday && !entry?.shift), shift: off ? null : { name: shift.name, start: shift.startTime, end: shift.endTime, flexible: !!shift.isFlexible } });
      }
      return json({ days });
    }

    case "GET requests": {
      // Company-defined requests: the types to choose from, my own requests, and those waiting for my decision.
      const decidable = await decidableWhere(s);
      const shape = (r: { id: string; status: string; details: string; startDate: Date | null; endDate: Date | null; amount: number | null; extra: string | null; decidedByName: string | null; decisionNote: string | null; createdAt: Date; managerApprovedBy: string | null; type: { name: string; extraLabel: string | null; approver: string }; employee?: { firstName: string; lastName: string; designation: { title: string } | null } }) => ({
        id: r.id, type: r.type.name, status: r.status, details: r.details, startDate: r.startDate ? ymd(r.startDate) : null, endDate: r.endDate ? ymd(r.endDate) : null, amount: r.amount, extraLabel: r.type.extraLabel, extra: r.extra,
        decidedBy: r.decidedByName, decisionNote: r.decisionNote, createdAt: r.createdAt.toISOString(),
        stage: r.status === "PENDING" && r.type.approver === "BOTH" ? (r.managerApprovedBy ? `Manager approved (${r.managerApprovedBy}), waiting for HR` : "Waiting for the manager") : null, employee: r.employee ? fullName(r.employee) : null, designation: r.employee?.designation?.title ?? null,
      });
      const [types, mine, toApprove] = await Promise.all([
        db.requestType.findMany({ where: { companyId: s.companyId, isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, description: true, approver: true, askDates: true, askAmount: true, extraLabel: true } }),
        s.employeeId ? db.staffRequest.findMany({ where: { companyId: s.companyId, employeeId: s.employeeId }, orderBy: { createdAt: "desc" }, take: 50, include: { type: { select: { name: true, extraLabel: true, approver: true } } } }) : [],
        db.staffRequest.findMany({ where: decidable, orderBy: { createdAt: "asc" }, take: 100, include: { type: { select: { name: true, extraLabel: true, approver: true } }, employee: { select: { firstName: true, lastName: true, designation: { select: { title: true } } } } } }),
      ]);
      return json({ currency: s.company.currency, types, mine: mine.map(shape), toApprove: toApprove.map(shape) });
    }
    case "POST requests": {
      const amount = typeof body.amount === "number" ? body.amount : text(body, "amount") ? Number(text(body, "amount")) : null;
      return json({ message: await createRequest(s, { typeId: text(body, "typeId"), details: text(body, "details"), startDate: text(body, "startDate") || null, endDate: text(body, "endDate") || null, amount, extra: text(body, "extra") || null }) });
    }

    case "POST push/register": {
      // The phone hands over its Expo push token after sign-in.
      const ok = await registerPushToken(s.userId, text(body, "token"), text(body, "platform"));
      if (!ok) throw new UserError("That is not a valid push token.");
      return json({ message: "Push notifications are on for this phone" });
    }
    case "POST push/unregister": {
      await db.pushToken.deleteMany({ where: { userId: s.userId, token: text(body, "token") } });
      return json({ message: "Push notifications are off for this phone" });
    }

    case "POST notifications/read": await db.notification.updateMany({ where: { userId: s.userId, readAt: null }, data: { readAt: new Date() } }); return json({ message: "Marked as read" });

    case "GET announcements": {
      const items = await db.announcement.findMany({ where: await visibleAnnouncementsWhere(s), orderBy: [{ pinned: "desc" }, { publishAt: "desc" }], take: 50 });
      return json({ announcements: items.map((a) => ({ id: a.id, title: a.title, body: a.body, pinned: a.pinned, author: a.authorName, publishedAt: a.publishAt.toISOString() })) });
    }

    case "GET approvals": {
      await needManager(s);
      const team = await manageable(s);
      const rows = await db.leaveRequest.findMany({
        where: { companyId: s.companyId, status: "PENDING", ...(team === "all" ? {} : { employeeId: { in: team } }), NOT: s.employeeId ? { employeeId: s.employeeId } : undefined },
        include: { leaveType: { select: { name: true, color: true } }, employee: { select: { firstName: true, lastName: true, designation: { select: { title: true } } } } },
        orderBy: { createdAt: "asc" }, take: 100,
      });
      return json({ leave: rows.map((r) => ({ id: r.id, employee: fullName(r.employee), designation: r.employee.designation?.title ?? null, type: r.leaveType.name, color: r.leaveType.color, startDate: ymd(r.startDate), endDate: ymd(r.endDate), days: r.days, isHalfDay: r.isHalfDay, reason: r.reason, createdAt: r.createdAt.toISOString() })) });
    }

    case "GET team/today": {
      await needManager(s);
      const team = await manageable(s);
      const day = today(tz);
      const people = await db.employee.findMany({
        where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] }, ...(team === "all" ? {} : { id: { in: team } }) },
        select: { id: true, firstName: true, lastName: true, designation: { select: { title: true } } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], take: 300,
      });
      const matrix = people.length ? await getDayMatrix(s.companyId, { from: day, to: day, employeeIds: people.map((p) => p.id) }) : new Map();
      return json({
        date: ymd(day),
        people: people.map((p) => {
          const d = matrix.get(p.id)?.[0];
          return { id: p.id, name: fullName(p), designation: p.designation?.title ?? null, code: d?.code ?? "-", label: d ? DAY_LABEL[d.code as keyof typeof DAY_LABEL] : "No record", checkIn: d?.attendance?.checkIn ? timeInTz(d.attendance.checkIn, tz) : null, checkOut: d?.attendance?.checkOut ? timeInTz(d.attendance.checkOut, tz) : null, leave: d?.leave?.typeName ?? null };
        }),
      });
    }
  }

  // Routes with an id
  const [a, b, c] = path;
  if (req.method === "GET" && a === "payslips" && b && !c) {
    const p = await db.payslip.findFirst({ where: { id: b, companyId: s.companyId }, include: { run: { select: { status: true } }, lines: { orderBy: { sortOrder: "asc" } } } });
    // Only your own payslip, and only once the payroll is approved (the same rule as the website).
    if (!p || p.employeeId !== s.employeeId || p.run.status === "DRAFT") return fail("Payslip not found.", 404);
    return json({
      id: p.id, label: `${monthName(p.month)} ${p.year}`, currency: s.company.currency, isPaid: p.isPaid,
      netPay: p.netPay, totalEarnings: p.totalEarnings, totalDeductions: p.totalDeductions, designation: p.designation, department: p.department,
      days: { working: p.workingDays, paid: p.paidDays, present: p.presentDays, absent: p.absentDays, paidLeave: p.paidLeaveDays, unpaidLeave: p.unpaidLeaveDays, late: p.lateCount },
      earnings: p.lines.filter((l) => l.type === "EARNING").map((l) => ({ name: l.name, amount: l.amount })),
      deductions: p.lines.filter((l) => l.type === "DEDUCTION").map((l) => ({ name: l.name, amount: l.amount })),
    });
  }
  if (req.method === "POST" && a === "attendance" && b === "requests" && c && path[3] === "cancel") return json({ message: await cancelAttendanceRequest(s, c) });
  if (req.method === "POST" && a === "requests" && b && c === "cancel") return json({ message: await cancelOwnRequest(s, b) });
  if (req.method === "POST" && a === "requests" && b && c === "decide") return json({ message: await decideStaffRequest(s, b, body.approve === true, text(body, "note") || null) });
  if (req.method === "POST" && a === "leave" && b && c === "cancel") return json({ message: await cancelLeave(b, s) });
  if (req.method === "POST" && a === "approvals" && b === "leave" && c) {
    await needManager(s);
    const approve = body.approve === true, note = text(body, "note");
    if (!approve && !note) throw new UserError("Please add a short note when rejecting.");
    return json({ message: await decideLeave(c, approve, note || null, s) });
  }
  return fail("Not found.", 404);
}

async function run(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  try { return await handle(req, (await ctx.params).path); }
  catch (e) {
    if (e instanceof HttpError) return fail(e.message, e.status);
    if (e instanceof UserError) return fail(e.message, 400);
    console.error("[mobile api]", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}
export const GET = run;
export const POST = run;
export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });
