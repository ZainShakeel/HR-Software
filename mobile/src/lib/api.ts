/**
 * Talks to the NexHR server (/api/mobile/v1). The address comes from EXPO_PUBLIC_API_URL (set it in a .env file
 * for local testing); otherwise the live site is used. The sign-in token is kept in the device's secure storage.
 */
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "https://nexhr-app-production.up.railway.app").replace(/\/$/, "");
const KEY = "nexhr_token";

let token: string | null = null;
let onSignedOut: (() => void) | null = null;
/** Called by the auth provider so an expired token sends the user back to the sign-in screen. */
export const setSignedOutHandler = (fn: (() => void) | null) => { onSignedOut = fn; };

export async function loadToken(): Promise<string | null> {
  try { token = Platform.OS === "web" ? globalThis.localStorage?.getItem(KEY) ?? null : await SecureStore.getItemAsync(KEY); } catch { token = null; }
  return token;
}
export async function saveToken(value: string | null) {
  token = value;
  try {
    if (Platform.OS === "web") { if (value) globalThis.localStorage?.setItem(KEY, value); else globalThis.localStorage?.removeItem(KEY); }
    else if (value) await SecureStore.setItemAsync(KEY, value); else await SecureStore.deleteItemAsync(KEY);
  } catch { /* storage unavailable: the session lasts until the app closes */ }
}

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export async function api<T>(path: string, options: { method?: "GET" | "POST"; body?: unknown } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/mobile/v1/${path}`, {
      method: options.method ?? (options.body ? "POST" : "GET"),
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch { throw new ApiError(0, "No connection. Check your internet and try again."); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) { await saveToken(null); onSignedOut?.(); }
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error || "Something went wrong. Please try again.");
  return data as T;
}

// ── Shapes returned by the server ──
export interface User {
  id: string; name: string; email: string; role: string; mustChangePassword: boolean; canApprove: boolean;
  company: { name: string; currency: string; timezone: string };
  employee: { code: string; name: string; phone: string | null; joinDate: string; designation: string | null; department: string | null; branch: string | null; manager: string | null; avatarUrl: string | null } | null;
}
export interface Punch { phase: "IN" | "OUT" | "DONE"; date: string; isOffDay: boolean; shift: { name: string; start: string; end: string }; checkIn: string | null; checkOut: string | null; workedMinutes: number; lateMinutes: number; status: string | null; needsLocation: boolean; branch: string | null }
export interface Balance { leaveTypeId: string; name: string; color: string; isPaid: boolean; total: number; used: number; pending: number; available: number }
export interface Announcement { id: string; title: string; body: string; pinned: boolean; publishedAt: string; author?: string | null }
export interface Home { today: string; punch: Punch | null; balances: Balance[]; unreadNotifications: number; pendingApprovals: number; canApprove: boolean; announcements: Announcement[] }
export interface AttendanceDay { date: string; code: string; label: string; holiday: string | null; leave: string | null; checkIn: string | null; checkOut: string | null; workedMinutes: number; lateMinutes: number }
export interface AttendanceMonth { month: string | null; label: string; days: AttendanceDay[]; summary: { workingDays: number; present: number; late: number; absent: number; leave: number; workedMinutes: number } | null }
export interface LeaveRequest { id: string; type: string; color: string; startDate: string; endDate: string; days: number; isHalfDay: boolean; reason: string; status: string; decidedBy: string | null; decisionNote: string | null; createdAt: string }
export interface LeaveOverview { year: number | null; balances: Balance[]; types: { id: string; name: string; allowHalfDay: boolean }[]; requests: LeaveRequest[] }
export interface PayslipRow { id: string; month: number; year: number; label: string; netPay: number; totalEarnings: number; totalDeductions: number; isPaid: boolean }
export interface Payslip { id: string; label: string; currency: string; isPaid: boolean; netPay: number; totalEarnings: number; totalDeductions: number; designation: string | null; department: string | null; days: { working: number; paid: number; present: number; absent: number; paidLeave: number; unpaidLeave: number; late: number }; earnings: { name: string; amount: number }[]; deductions: { name: string; amount: number }[] }
export interface Notice { id: string; title: string; body: string | null; type: string; read: boolean; createdAt: string }
export interface Approval { id: string; employee: string; designation: string | null; type: string; color: string; startDate: string; endDate: string; days: number; isHalfDay: boolean; reason: string; createdAt: string }
export interface TeamPerson { id: string; name: string; designation: string | null; code: string; label: string; checkIn: string | null; checkOut: string | null; leave: string | null }

// ── Small formatters ──
export const money = (n: number, currency: string) => `${currency} ${new Intl.NumberFormat("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)}`;
export const hours = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** "2026-12-04" -> "Fri, 4 Dec 2026" (dates from the server are plain calendar dates, so they are read as UTC). */
export function day(ymd: string, withYear = true) { const d = new Date(`${ymd}T00:00:00Z`); return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${withYear ? ` ${d.getUTCFullYear()}` : ""}`; }
export function ago(iso: string) { const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000); if (s < 60) return "just now"; if (s < 3600) return `${Math.floor(s / 60)} min ago`; if (s < 86400) return `${Math.floor(s / 3600)} h ago`; return `${Math.floor(s / 86400)} d ago`; }
/** "09:05" (24h, from the server) -> "9:05 AM" */
export function clock(hm: string | null) { if (!hm) return "--"; const [h, m] = hm.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; }
export const todayYmd = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const addDays = (ymd: string, n: number) => { const d = new Date(`${ymd}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
