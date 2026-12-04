/**
 * Sign-in for the mobile app. The app has no cookies: it sends `Authorization: Bearer <token>`.
 * The token is a signed JWT with its own audience, so a web session cookie can never be used as a mobile token
 * (or the other way round). Every request re-reads the user, so deactivating an account works immediately.
 */
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import type { Session } from "@/lib/session";

const AUDIENCE = "nexhr-mobile";
const MAX_AGE_DAYS = 30;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(s || "dev-insecure-secret");
}

export async function createMobileToken(userId: string): Promise<string> {
  return new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setAudience(AUDIENCE).setIssuedAt().setExpirationTime(`${MAX_AGE_DAYS}d`).sign(secret());
}

/** The tenant session for a mobile request, or null when the token is missing, invalid or the account is not usable. */
export async function mobileSession(req: Request): Promise<Session | null> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;
  let uid: string;
  try { uid = String((await jwtVerify(token, secret(), { audience: AUDIENCE })).payload.uid); } catch { return null; }
  const u = await db.user.findUnique({
    where: { id: uid },
    include: { employee: { select: { id: true } }, company: { select: { id: true, name: true, slug: true, timezone: true, currency: true, status: true, logoUrl: true } } },
  });
  if (!u || !u.isActive || u.role === "SUPER_ADMIN" || !u.company) return null;
  if (u.company.status === "SUSPENDED" || u.company.status === "CANCELLED") return null;
  return { userId: u.id, name: u.name, email: u.email, role: u.role, companyId: u.company.id, employeeId: u.employee?.id ?? null, mustChangePassword: u.mustChangePassword, company: u.company };
}
