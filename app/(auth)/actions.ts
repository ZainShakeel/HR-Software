"use server";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { act, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { createSession, currentTenantSlug, destroySession, getSession, workspaceEntryUrl } from "@/lib/session";
import { SUBDOMAINS_ENABLED } from "@/lib/tenant-host";
import { provisionCompany } from "@/lib/company-setup";
import { appUrl, audit, sendMail, workspaceUrl } from "@/lib/notify";
import { onCompanySignup } from "@/lib/signup-hook";
import { checkSecondStep, clearPendingLogin, getPendingLogin, setPendingLogin } from "@/lib/two-step";

type LoginUser = { id: string; role: string; mustChangePassword: boolean; company: { slug: string } | null };
/** Password (and second step, when on) accepted: start the session and send the person to the right place. */
async function finishLogin(user: LoginUser): Promise<never> {
  const host = await currentTenantSlug();
  const next = user.mustChangePassword ? "/account?first=1" : "/dashboard";
  if (user.role === "SUPER_ADMIN" || !user.company) {
    if (host) throw new UserError("Incorrect e-mail or password.");
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    await createSession(user.id);
    redirect("/platform");
  }
  // On a company subdomain only that company's people may sign in.
  if (host && host !== user.company.slug) throw new UserError("This account does not belong to this workspace. Check the address or sign in from the main site.");
  await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  if (SUBDOMAINS_ENABLED && !host) redirect(await workspaceEntryUrl(user.id, user.company.slug, next)); // main site -> company subdomain
  await createSession(user.id);
  redirect(next);
}

export async function login(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const email = reqStr(fd, "email", "E-mail").toLowerCase();
    const password = reqStr(fd, "password", "Password");
    const user = await db.user.findUnique({ where: { email }, include: { company: { select: { status: true, slug: true, name: true } } } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new UserError("Incorrect e-mail or password.");
    if (!user.isActive) throw new UserError("This account has been deactivated. Please contact your HR team.");
    const host = await currentTenantSlug();
    if (host && (user.role === "SUPER_ADMIN" || !user.company)) throw new UserError("Incorrect e-mail or password.");
    if (host && user.company && host !== user.company.slug) throw new UserError("This account does not belong to this workspace. Check the address or sign in from the main site.");
    if (user.totpEnabled) {
      // The password is right; the code from the authenticator app is asked on the next page.
      await setPendingLogin(user.id);
      redirect("/login/verify");
    }
    await finishLogin(user);
  });
}

/** Second step of signing in: the 6-digit code from the authenticator app, or a recovery code. */
export async function verifyTwoStep(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const userId = await getPendingLogin();
    if (!userId) redirect("/login");
    const code = reqStr(fd, "code", "Code");
    const r = await checkSecondStep(userId, code);
    if (r === "locked") throw new UserError("Too many wrong codes. Wait ten minutes, then sign in again.");
    if (r === "wrong") throw new UserError("That code is not right. Enter the current 6-digit code from your authenticator app, or one of your recovery codes.");
    const user = await db.user.findUnique({ where: { id: userId }, include: { company: { select: { slug: true } } } });
    if (!user || !user.isActive) redirect("/login");
    await clearPendingLogin();
    await finishLogin(user);
  });
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

export async function register(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const password = reqStr(fd, "password", "Password");
    if (password.length < 8) throw new UserError("Password must be at least 8 characters.");
    const { company, owner } = await provisionCompany({
      name: reqStr(fd, "company", "Company name"), ownerName: reqStr(fd, "name", "Your name"), ownerEmail: reqStr(fd, "email", "Work e-mail"),
      ownerPassword: password, phone: str(fd, "phone") || null, city: str(fd, "city") || null, size: str(fd, "size") || null, industry: str(fd, "industry") || null,
      country: str(fd, "country") || null, currency: str(fd, "currency") || null, slug: str(fd, "slug") || null,
      planCode: str(fd, "plan") || undefined,
    });
    await audit({ userId: owner.id, name: owner.name, companyId: company.id }, "REGISTER", "Company", company.id, `Workspace ${company.name} created`);
    await sendMail({ to: owner.email, companyId: company.id, subject: "Welcome to NexHR", text: `Hi ${owner.name},\n\nYour workspace "${company.name}" is ready. Sign in at ${workspaceUrl(company.slug, "/login")} to add your team.\n\nYour 14-day free trial has started.` });
    await onCompanySignup({ company: company.name, companyId: company.id, ownerName: owner.name, ownerEmail: owner.email, phone: company.phone, country: company.country, city: company.city, size: company.size, currency: company.currency, plan: str(fd, "plan") || null });
    await db.user.update({ where: { id: owner.id }, data: { lastLoginAt: new Date() } });
    if (SUBDOMAINS_ENABLED) redirect(await workspaceEntryUrl(owner.id, company.slug, "/dashboard?welcome=1"));
    await createSession(owner.id);
    redirect("/dashboard?welcome=1");
  });
}

export async function requestReset(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const email = reqStr(fd, "email", "E-mail").toLowerCase();
    const user = await db.user.findUnique({ where: { email } });
    if (user && user.isActive) {
      const token = crypto.randomBytes(32).toString("hex");
      await db.user.update({ where: { id: user.id }, data: { resetToken: token, resetExpiresAt: new Date(Date.now() + 3600_000) } });
      await sendMail({ to: email, companyId: user.companyId, subject: "Reset your NexHR password", text: `Hi ${user.name},\n\nUse this link to set a new password (valid for 1 hour):\n${appUrl(`/reset/${token}`)}\n\nIf you did not ask for this, you can ignore this e-mail.` });
    }
    return "If an account exists for that e-mail, a reset link has been sent.";
  });
}

export async function resetPassword(token: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const password = reqStr(fd, "password", "Password");
    if (password.length < 8) throw new UserError("Password must be at least 8 characters.");
    if (password !== str(fd, "confirm")) throw new UserError("The two passwords do not match.");
    const user = await db.user.findUnique({ where: { resetToken: token } });
    if (!user || !user.resetExpiresAt || user.resetExpiresAt < new Date()) throw new UserError("This reset link is invalid or has expired.");
    await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10), resetToken: null, resetExpiresAt: null, mustChangePassword: false } });
    redirect("/login?reset=1");
  });
}

export async function changePassword(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await getSession();
    if (!s) redirect("/login");
    const next = reqStr(fd, "password", "New password");
    if (next.length < 8) throw new UserError("Password must be at least 8 characters.");
    if (next !== str(fd, "confirm")) throw new UserError("The two passwords do not match.");
    const user = await db.user.findUniqueOrThrow({ where: { id: s.userId } });
    if (!(await bcrypt.compare(str(fd, "current"), user.passwordHash))) throw new UserError("Your current password is incorrect.");
    await db.user.update({ where: { id: s.userId }, data: { passwordHash: await bcrypt.hash(next, 10), mustChangePassword: false } });
    return "Password updated";
  });
}
