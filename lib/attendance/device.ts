/**
 * Attendance from fingerprint / face machines.
 * Three ways in, all ending in recordDevicePunches():
 *   1. a log file exported from the machine and uploaded in Settings -> Attendance -> Biometric,
 *   2. a machine that pushes its log to /iclock (ZKTeco-style "ADMS" push), registered by serial number,
 *   3. the REST API: POST /api/v1/attendance/punches with an API key that has the attendance:write permission.
 *
 * A machine only knows "this ID touched it at this time". For each employee and day the first punch becomes the
 * check-in and the last one the check-out; late minutes, half days and overtime are then worked out by the same
 * rules as every other attendance entry.
 */
import { db } from "@/lib/db";
import { dayOf, parseDate, today, ymd, zonedTime } from "@/lib/dates";
import { upsertManualAttendance } from "./engine";

export interface DevicePunch { id: string; at: Date }
export interface PunchResult { received: number; saved: number; days: number; unknownIds: string[]; skipped: string[] }

/** Two punches closer together than this are one touch (people often press twice). */
const DOUBLE_TOUCH_MS = 2 * 60_000;
const digits = (s: string) => s.replace(/\D/g, "").replace(/^0+/, "");

/**
 * Saves punches. `id` is matched to an employee by their Biometric ID first, then by the employee code,
 * then by the number in the code (machine ID 9 matches EMP-0009).
 */
export async function recordDevicePunches(companyId: string, punches: DevicePunch[]): Promise<PunchResult> {
  const result: PunchResult = { received: punches.length, saved: 0, days: 0, unknownIds: [], skipped: [] };
  if (punches.length === 0) return result;
  const [company, employees] = await Promise.all([
    db.company.findUnique({ where: { id: companyId }, select: { timezone: true } }),
    db.employee.findMany({ where: { companyId }, select: { id: true, code: true, biometricId: true, firstName: true, lastName: true } }),
  ]);
  if (!company) return result;
  const tz = company.timezone;
  const byBio = new Map(employees.filter((e) => e.biometricId).map((e) => [e.biometricId!.trim().toLowerCase(), e]));
  const byCode = new Map(employees.map((e) => [e.code.trim().toLowerCase(), e]));
  const byNumber = new Map<string, typeof employees[number] | null>();
  for (const e of employees) { const n = digits(e.code); if (n) byNumber.set(n, byNumber.has(n) ? null : e); } // null = ambiguous
  const find = (raw: string) => { const k = raw.trim().toLowerCase(); return byBio.get(k) ?? byCode.get(k) ?? (digits(k) ? byNumber.get(digits(k)) ?? null : null); };

  // employee -> day -> punch times
  const groups = new Map<string, { employeeId: string; day: Date; times: number[] }>();
  const unknown = new Set<string>();
  const now = Date.now();
  for (const p of punches) {
    if (!(p.at instanceof Date) || Number.isNaN(p.at.getTime()) || p.at.getTime() > now + 5 * 60_000) { result.skipped.push(`${p.id}: time is missing or in the future`); continue; }
    const e = find(p.id);
    if (!e) { unknown.add(p.id); continue; }
    const day = dayOf(p.at, tz);
    const key = `${e.id}|${ymd(day)}`;
    const g = groups.get(key) ?? { employeeId: e.id, day, times: [] };
    g.times.push(p.at.getTime()); groups.set(key, g);
  }
  result.unknownIds = [...unknown].slice(0, 50);

  for (const g of groups.values()) {
    try {
      const existing = await db.attendance.findUnique({ where: { employeeId_date: { employeeId: g.employeeId, date: g.day } }, select: { checkIn: true, checkOut: true, source: true, status: true } });
      // Never overwrite a day an admin entered or corrected by hand.
      if (existing && (existing.source === "MANUAL" || existing.source === "REGULARIZED")) { result.skipped.push(`${ymd(g.day)}: already entered by hand, left as it is`); continue; }
      const all = [...g.times, ...(existing?.checkIn ? [existing.checkIn.getTime()] : []), ...(existing?.checkOut ? [existing.checkOut.getTime()] : [])].sort((a, b) => a - b);
      const first = all[0]!, last = all[all.length - 1]!;
      const checkOut = last - first >= DOUBLE_TOUCH_MS ? new Date(last) : null;
      if (existing?.checkIn?.getTime() === first && (existing.checkOut?.getTime() ?? null) === (checkOut?.getTime() ?? null)) continue; // nothing new
      await upsertManualAttendance(companyId, g.employeeId, g.day, { checkIn: new Date(first), checkOut }, "BIOMETRIC");
      result.saved += g.times.length; result.days += 1;
    } catch (e) {
      result.skipped.push(`${ymd(g.day)}: ${e instanceof Error ? e.message : "could not be saved"}`);
    }
  }
  result.skipped = result.skipped.slice(0, 50);
  return result;
}

/** "2026-12-05 09:02:11" or "2026-12-05T09:02" written on the machine's clock -> an instant, using the company's timezone. */
export function deviceTime(text: string, tz: string): Date | null {
  const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(text.trim());
  if (!m) return null;
  const day = parseDate(`${m[1]}-${m[2]!.padStart(2, "0")}-${m[3]!.padStart(2, "0")}`);
  if (!day) return null;
  const at = zonedTime(day, `${m[4]!.padStart(2, "0")}:${m[5]}`, tz);
  return new Date(at.getTime() + Number(m[6] ?? 0) * 1000);
}

/**
 * Reads a log exported from a machine. Understands:
 *  - ZKTeco "attlog.dat": lines of  ID <tab> 2026-12-05 09:02:11 <tab> ...
 *  - CSV / Excel exports with a header row containing an ID column (id, user id, employee, code, pin, ac-no ...)
 *    and either a date-time column or separate date and time columns.
 */
export function parseDeviceLog(text: string, tz: string): { punches: DevicePunch[]; bad: number } {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const punches: DevicePunch[] = []; let bad = 0;
  if (lines.length === 0) return { punches, bad };
  const split = (l: string) => (l.includes("\t") ? l.split("\t") : l.includes(",") ? l.split(",") : l.split(/\s{2,}|;/)).map((c) => c.trim().replace(/^"|"$/g, ""));
  const head = split(lines[0]!).map((h) => h.toLowerCase());
  const looksLikeHeader = head.some((h) => /id|user|emp|code|pin|ac-?no|name|date|time/.test(h)) && !/^\d{4}[-/]\d/.test(head[1] ?? "");
  if (looksLikeHeader) {
    const idCol = head.findIndex((h) => /^(id|user ?id|userid|emp(loyee)?( ?(id|code|no))?|code|pin|ac-?no\.?|enroll ?(id|no)|badge)/.test(h));
    const dtCol = head.findIndex((h) => /date ?time|datetime|timestamp|punch|check ?time|^time$/.test(h) && !/^date$/.test(h));
    const dateCol = head.findIndex((h) => /^date$/.test(h)), timeCol = head.findIndex((h) => /^time$/.test(h));
    for (const l of lines.slice(1)) {
      const c = split(l);
      const id = c[idCol >= 0 ? idCol : 0] ?? "";
      const when = dateCol >= 0 && timeCol >= 0 ? `${c[dateCol]} ${c[timeCol]}` : c[dtCol >= 0 ? dtCol : 1] ?? "";
      const at = deviceTime(when, tz);
      if (id && at) punches.push({ id, at }); else bad++;
    }
  } else {
    for (const l of lines) {
      const m = /^(\S+)\s+(\d{4}[-/]\d{1,2}[-/]\d{1,2}[ T]\d{1,2}:\d{2}(?::\d{2})?)/.exec(l);
      const at = m ? deviceTime(m[2]!, tz) : null;
      if (m && at) punches.push({ id: m[1]!, at }); else bad++;
    }
  }
  return { punches, bad };
}

/** Keeps a machine's last-seen time and running total up to date. */
export async function touchDevice(serial: string, received = 0) {
  await db.biometricDevice.updateMany({ where: { serial }, data: { lastSeenAt: new Date(), ...(received ? { received: { increment: received } } : {}) } });
}
export const todayOf = (tz: string) => today(tz);
