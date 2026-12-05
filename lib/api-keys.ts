/**
 * Company API keys for the public REST API (/api/v1).
 * A key looks like `nx_live_<48 hex characters>`. We store only its SHA-256 hash, so a leaked database
 * cannot be used to call the API, and the full key can be shown just once, when it is created.
 */
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";

export const API_SCOPES = [
  { key: "employees:read", label: "Employees", hint: "Names, codes, job details, status" },
  { key: "attendance:read", label: "Attendance", hint: "Daily check-in and check-out records" },
  { key: "leave:read", label: "Leave", hint: "Leave requests and their status" },
  { key: "org:read", label: "Organisation", hint: "Departments, designations, branches" },
  { key: "attendance:write", label: "Send attendance", hint: "Lets a biometric machine or script add check-in and check-out times" },
] as const;
export type ApiScope = (typeof API_SCOPES)[number]["key"];
export const cleanScopes = (values: string[]) => API_SCOPES.map((s) => s.key as string).filter((k) => values.includes(k));

const hash = (key: string) => createHash("sha256").update(key).digest("hex");

/** Creates a key. The returned `secret` is the only time the full key exists outside the caller's hands. */
export async function createApiKey(companyId: string, name: string, scopes: string[], createdByName: string | null) {
  const secret = `nx_live_${randomBytes(24).toString("hex")}`;
  const row = await db.apiKey.create({ data: { companyId, name, scopes: cleanScopes(scopes), createdByName, prefix: secret.slice(0, 14), keyHash: hash(secret) } });
  return { id: row.id, secret };
}

export interface ApiCaller { keyId: string; companyId: string; scopes: string[]; timezone: string; currency: string }

/** Requests per key per minute. */
const LIMIT = 120;
const hits = new Map<string, number[]>();
export function overLimit(keyId: string): boolean {
  const now = Date.now();
  const recent = (hits.get(keyId) ?? []).filter((t) => now - t < 60_000);
  recent.push(now); hits.set(keyId, recent);
  return recent.length > LIMIT;
}

/** Resolves the `Authorization: Bearer nx_live_...` header to a company, or null. Revoked keys and inactive companies are refused. */
export async function authenticateApiKey(req: Request): Promise<ApiCaller | null> {
  const header = req.headers.get("authorization") ?? "";
  const key = header.startsWith("Bearer ") ? header.slice(7).trim() : (req.headers.get("x-api-key") ?? "").trim();
  if (!/^nx_live_[0-9a-f]{48}$/.test(key)) return null;
  const row = await db.apiKey.findUnique({ where: { keyHash: hash(key) }, include: { company: { select: { status: true, timezone: true, currency: true } } } });
  if (!row || row.revokedAt || row.company.status === "SUSPENDED" || row.company.status === "CANCELLED") return null;
  // Record use at most once a minute to keep writes low.
  if (!row.lastUsedAt || Date.now() - row.lastUsedAt.getTime() > 60_000) db.apiKey.update({ where: { id: row.id }, data: { lastUsedAt: new Date() } }).catch(() => {});
  return { keyId: row.id, companyId: row.companyId, scopes: row.scopes, timezone: row.company.timezone, currency: row.company.currency };
}
