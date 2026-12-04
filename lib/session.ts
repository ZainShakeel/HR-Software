import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";
import { db } from "./db";
import { subdomainOf, SUBDOMAINS_ENABLED, tenantUrl } from "./tenant-host";
import { applyDisplayCurrency } from "./display-currency";
import { canPlatform, cleanSections, PLATFORM_SECTIONS, type PlatformGate } from "./platform-access";

const COOKIE = "nexhr_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(s || "dev-insecure-secret");
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}
/** Company slug of the subdomain this request came in on (null on the main site). */
export async function currentTenantSlug(): Promise<string | null> {
  return subdomainOf((await headers()).get("host"));
}
/**
 * One-time, 60-second token used to carry a fresh sign-in from the main site to the company's own subdomain
 * (cookies are not shared between hosts). It uses a different claim than the session token, so it can never be used as one.
 */
export async function createHandoffToken(userId: string) {
  return new SignJWT({ handoff: userId }).setProtectedHeader({ alg: "HS256" }).setAudience("nexhr-handoff").setIssuedAt().setExpirationTime("60s").sign(secret());
}
export async function verifyHandoffToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), { audience: "nexhr-handoff" });
    return typeof payload.handoff === "string" ? payload.handoff : null;
  } catch { return null; }
}
/** Where a signed-in user of this company should land: their own subdomain when subdomains are on. */
export async function workspaceEntryUrl(userId: string, slug: string, next = "/dashboard"): Promise<string> {
  if (!SUBDOMAINS_ENABLED) return next;
  return tenantUrl(slug, `/auth/handoff?t=${encodeURIComponent(await createHandoffToken(userId))}&next=${encodeURIComponent(next)}`);
}
export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export interface Session {
  userId: string;
  name: string;
  email: string;
  role: Role;
  /** Present for every tenant user */
  companyId: string;
  /** The user's own employee record (null for an owner without one) */
  employeeId: string | null;
  mustChangePassword: boolean;
  company: { id: string; name: string; slug: string; timezone: string; currency: string; status: string; logoUrl: string | null };
}
export interface PlatformSession { userId: string; name: string; email: string; role: "SUPER_ADMIN"; /** Full access (see lib/platform-access) */ owner: boolean; /** Sections a limited admin may open */ sections: string[] }

const loadUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  let uid: string;
  try {
    uid = String((await jwtVerify(token, secret())).payload.uid);
  } catch { return null; }
  const user = await db.user.findUnique({
    where: { id: uid },
    include: {
      employee: { select: { id: true } },
      company: { select: { id: true, name: true, slug: true, timezone: true, currency: true, status: true, logoUrl: true } },
    },
  });
  return user && user.isActive ? user : null;
});

/** Tenant session or null. Verified against the database on every request. */
export async function getSession(): Promise<Session | null> {
  const u = await loadUser();
  if (!u || u.role === "SUPER_ADMIN" || !u.company) return null;
  return {
    userId: u.id, name: u.name, email: u.email, role: u.role, companyId: u.company.id,
    employeeId: u.employee?.id ?? null, mustChangePassword: u.mustChangePassword, company: u.company,
  };
}
/** Use at the top of every tenant page / action. Redirects to /login when signed out. */
export async function requireSession(): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (SUBDOMAINS_ENABLED) {
    const host = await currentTenantSlug();
    // A workspace is only served on its own subdomain: move a main-site session there, and refuse a foreign subdomain.
    if (!host) redirect(await workspaceEntryUrl(s.userId, s.company.slug));
    if (host !== s.company.slug) redirect("/login?workspace=other");
  }
  if (s.company.status === "SUSPENDED" || s.company.status === "CANCELLED") redirect("/suspended");
  await applyDisplayCurrency();
  return s;
}
export async function getPlatformSession(): Promise<PlatformSession | null> {
  const u = await loadUser();
  if (!u || u.role !== "SUPER_ADMIN") return null;
  const owner = u.platformRole !== "ADMIN";
  return { userId: u.id, name: u.name, email: u.email, role: "SUPER_ADMIN", owner, sections: owner ? PLATFORM_SECTIONS.map((x) => x.key) : cleanSections(u.platformSections) };
}
/**
 * Use at the top of every console page and action. Pass the section the page belongs to (or "owner"):
 * a limited admin without it is sent back to the console dashboard.
 */
export async function requirePlatform(gate?: PlatformGate): Promise<PlatformSession> {
  const s = await getPlatformSession();
  if (!s) redirect("/login");
  if (gate && !canPlatform(s, gate)) redirect("/platform?denied=1");
  await applyDisplayCurrency();
  return s;
}
