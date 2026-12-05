"use server";
import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { cleanSections } from "@/lib/platform-access";
import { PLACEMENT_ALIASES, placementOf, safeHref, templateOf, textToBullets } from "@/lib/offers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { act, bool, numOf, optStr, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { requirePlatform } from "@/lib/session";
import { claimSlug, provisionCompany } from "@/lib/company-setup";
import { addDays, dayOf, fmtDate, parseDate } from "@/lib/dates";
import { money, round2 } from "@/lib/format";
import { appUrl, notifyAdmins, sendMail } from "@/lib/notify";
import { runJob } from "@/lib/automation";
import { JOBS } from "@/lib/automation/jobs";
import { PLATFORM_TZ, platformAudit, tempPassword } from "@/lib/platform";
import { clearPublicCache } from "@/lib/platform/public-plans";
import { periodEnd } from "@/lib/platform/billing";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function companyOrThrow(id: string) {
  const company = await db.company.findUnique({ where: { id }, include: { plan: true } });
  if (!company) throw new UserError("This company no longer exists.");
  return company;
}
async function ownerOf(companyId: string) {
  return db.user.findFirst({ where: { companyId, role: "OWNER" }, orderBy: { createdAt: "asc" } });
}
function refresh(companyId?: string) {
  revalidatePath("/platform", "layout");
  if (companyId) revalidatePath(`/platform/companies/${companyId}`);
}

// ───────────────────────────── Companies ─────────────────────────────

/** The company form, without the password. */
function companyFields(fd: FormData) {
  const name = reqStr(fd, "name", "Company name");
  const ownerName = reqStr(fd, "ownerName", "Owner name");
  const ownerEmail = reqStr(fd, "ownerEmail", "Owner e-mail").toLowerCase();
  if (!EMAIL_RE.test(ownerEmail)) throw new UserError("Enter a valid owner e-mail address.");
  const trialDays = Math.round(numOf(fd, "trialDays", 14));
  if (trialDays < 0 || trialDays > 365) throw new UserError("Trial days must be between 0 and 365.");
  return { name, ownerName, ownerEmail, trialDays, planCode: str(fd, "planCode") || null, city: optStr(fd, "city"), phone: optStr(fd, "phone"), country: optStr(fd, "country"), currency: optStr(fd, "currency"), slug: optStr(fd, "slug") };
}
type CompanyFields = ReturnType<typeof companyFields>;

async function provisionFromConsole(s: { userId: string; name: string }, f: CompanyFields, password: string, status: "TRIAL" | "ACTIVE", note: string) {
  if (f.planCode && !(await db.plan.findUnique({ where: { code: f.planCode } }))) throw new UserError("The selected plan no longer exists.");
  const { company, owner } = await provisionCompany({ name: f.name, ownerName: f.ownerName, ownerEmail: f.ownerEmail, ownerPassword: password, planCode: f.planCode ?? undefined, trialDays: f.trialDays, status, city: f.city, phone: f.phone, country: f.country, currency: f.currency, slug: f.slug });
  // The password was chosen by the platform team, so the owner must replace it on first sign-in.
  await db.user.update({ where: { id: owner.id }, data: { mustChangePassword: true } });
  await sendMail({ to: owner.email, companyId: company.id, subject: "Your NexHR workspace is ready", text: `Hi ${owner.name},\n\nA NexHR workspace has been created for "${company.name}". Sign in at ${appUrl("/login")} with this e-mail address and the temporary password below, then choose your own password.\n\nTemporary password: ${password}\n` });
  await platformAudit(s as Parameters<typeof platformAudit>[0], "CREATE", "Company", company.id, `Company ${company.name} created from the platform console (${status}, ${f.trialDays}-day trial)${note}`, company.id);
  return company;
}

/** Super admins create the company at once. A limited admin's form becomes a request for a super admin to approve. */
export async function createCompany(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    const f = companyFields(fd);
    if (!s.owner) {
      if (await db.user.findUnique({ where: { email: f.ownerEmail } })) throw new UserError("An account with this owner e-mail already exists.");
      if (await db.companyRequest.findFirst({ where: { status: "PENDING", ownerEmail: f.ownerEmail } })) throw new UserError("A request for this owner e-mail is already waiting for approval.");
      const r = await db.companyRequest.create({ data: { payload: f as unknown as Prisma.InputJsonValue, companyName: f.name, ownerEmail: f.ownerEmail, requestedById: s.userId, requestedByName: s.name } });
      await platformAudit(s, "CREATE", "CompanyRequest", r.id, `${s.name} asked to add company ${f.name}`);
      // Tell every super admin.
      const owners = await db.user.findMany({ where: { role: "SUPER_ADMIN", isActive: true, platformRole: { not: "ADMIN" } }, select: { email: true } });
      for (const o of owners) await sendMail({ to: o.email, subject: `Company request: ${f.name}`, text: `${s.name} asked to add the company "${f.name}" (owner ${f.ownerName}, ${f.ownerEmail}).\n\nApprove or reject it: ${appUrl("/platform/companies")}` }).catch(() => {});
      refresh();
      return { message: "Sent to a super admin for approval", data: { requested: true } };
    }
    const password = reqStr(fd, "ownerPassword", "Password");
    if (password.length < 8) throw new UserError("The password must be at least 8 characters.");
    const company = await provisionFromConsole(s, f, password, str(fd, "status") === "ACTIVE" ? "ACTIVE" : "TRIAL", "");
    refresh();
    return { message: `${company.name} created`, data: { id: company.id } };
  });
}

/** Super admin approves an admin's request: the company is created with a temporary password e-mailed to its owner. */
export async function approveCompanyRequest(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    const r = await db.companyRequest.findUnique({ where: { id } });
    if (!r || r.status !== "PENDING") throw new UserError("This request has already been decided.");
    const f = r.payload as unknown as CompanyFields;
    if (await db.user.findUnique({ where: { email: f.ownerEmail } })) throw new UserError("An account with this owner e-mail now exists. Reject the request or ask for another e-mail.");
    const password = tempPassword();
    const company = await provisionFromConsole(s, f, password, "TRIAL", `, requested by ${r.requestedByName}`);
    await db.companyRequest.update({ where: { id }, data: { status: "APPROVED", decidedByName: s.name, decidedAt: new Date(), companyId: company.id } });
    refresh();
    return `${company.name} created. The owner was e-mailed a temporary password.`;
  });
}
export async function rejectCompanyRequest(id: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    const r = await db.companyRequest.findUnique({ where: { id } });
    if (!r || r.status !== "PENDING") throw new UserError("This request has already been decided.");
    const note = reqStr(fd, "note", "A reason").slice(0, 300);
    await db.companyRequest.update({ where: { id }, data: { status: "REJECTED", decidedByName: s.name, decidedAt: new Date(), decisionNote: note } });
    await platformAudit(s, "UPDATE", "CompanyRequest", id, `Rejected the request to add ${r.companyName}: ${note}`);
    refresh();
    return "Request rejected";
  });
}

export async function changePlan(companyId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    const company = await companyOrThrow(companyId);
    const plan = await db.plan.findUnique({ where: { id: reqStr(fd, "planId", "Plan") } });
    if (!plan) throw new UserError("The selected plan no longer exists.");
    if (plan.id === company.planId) throw new UserError(`${company.name} is already on the ${plan.name} plan.`);
    await db.company.update({ where: { id: company.id }, data: { planId: plan.id } });
    await notifyAdmins(company.id, { title: `Your plan is now ${plan.name}`, body: `Up to ${plan.maxEmployees} employees.`, link: "/settings/billing", type: "INFO" });
    await platformAudit(s, "PLAN_CHANGE", "Company", company.id, `Plan changed from ${company.plan?.name ?? "none"} to ${plan.name}`, company.id);
    refresh(company.id);
    return `Plan changed to ${plan.name}`;
  });
}

export async function setCompanyStatus(companyId: string, target: "ACTIVE" | "SUSPENDED" | "CANCELLED"): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    if (!["ACTIVE", "SUSPENDED", "CANCELLED"].includes(target)) throw new UserError("Unknown status.");
    const company = await companyOrThrow(companyId);
    let next: "ACTIVE" | "TRIAL" | "SUSPENDED" | "CANCELLED" = target;
    if (target === "ACTIVE") {
      // Re-activating a workspace that never paid and is still inside its trial puts it back on trial.
      const paid = await db.subscription.count({ where: { companyId, cycle: { not: "TRIAL" }, amount: { gt: 0 } } });
      if (!paid && company.status !== "TRIAL" && company.trialEndsAt && company.trialEndsAt > new Date()) next = "TRIAL";
    }
    if (next === company.status) throw new UserError(`${company.name} is already ${next.toLowerCase()}.`);
    await db.company.update({ where: { id: companyId }, data: { status: next } });
    if (target === "CANCELLED") await db.subscription.updateMany({ where: { companyId, status: "ACTIVE" }, data: { status: "CANCELLED" } });

    const owner = await ownerOf(companyId);
    if (owner) {
      const text =
        next === "SUSPENDED" ? `The NexHR workspace for "${company.name}" has been suspended. Sign-in is disabled until it is re-activated. Your data is kept. Please contact our team to restore access.`
        : next === "CANCELLED" ? `The NexHR workspace for "${company.name}" has been cancelled. Sign-in is disabled. Please contact our team if you would like to come back.`
        : `The NexHR workspace for "${company.name}" is active again. You can sign in at ${appUrl("/login")}.`;
      await sendMail({ to: owner.email, companyId, subject: `NexHR workspace ${next === "SUSPENDED" ? "suspended" : next === "CANCELLED" ? "cancelled" : "re-activated"}`, text: `Hi ${owner.name},\n\n${text}\n\nNexHR` });
    }
    const action = next === "SUSPENDED" ? "SUSPEND" : next === "CANCELLED" ? "CANCEL" : company.status === "TRIAL" ? "ACTIVATE" : "REACTIVATE";
    await platformAudit(s, action, "Company", companyId, `Status changed from ${company.status} to ${next}`, companyId);
    refresh(companyId);
    return `${company.name} is now ${next.toLowerCase()}`;
  });
}

export async function extendTrial(companyId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    const company = await companyOrThrow(companyId);
    if (company.status !== "TRIAL") throw new UserError("Only a company on trial can have its trial extended. Re-activate it first if it is suspended.");
    const days = Math.round(numOf(fd, "days", 0));
    if (days < 1 || days > 365) throw new UserError("Enter a number of days between 1 and 365.");
    const now = new Date();
    const from = company.trialEndsAt && company.trialEndsAt > now ? company.trialEndsAt : now;
    const trialEndsAt = addDays(from, days);
    await db.company.update({ where: { id: companyId }, data: { trialEndsAt } });
    const trialSub = await db.subscription.findFirst({ where: { companyId, cycle: "TRIAL" }, orderBy: { createdAt: "desc" } });
    if (trialSub) await db.subscription.update({ where: { id: trialSub.id }, data: { endDate: trialEndsAt, status: "ACTIVE" } });
    const until = fmtDate(dayOf(trialEndsAt, company.timezone));
    await notifyAdmins(companyId, { title: "Your free trial has been extended", body: `It now runs until ${until}.`, link: "/settings/billing", type: "SUCCESS" });
    await platformAudit(s, "TRIAL_EXTEND", "Company", companyId, `Trial extended by ${days} day${days === 1 ? "" : "s"} to ${until}`, companyId);
    refresh(companyId);
    return `Trial extended to ${until}`;
  });
}

export async function recordPayment(companyId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    const company = await companyOrThrow(companyId);
    if (company.status === "CANCELLED") throw new UserError("This company is cancelled. Re-activate it before recording a payment.");
    const plan = await db.plan.findUnique({ where: { id: reqStr(fd, "planId", "Plan") } });
    if (!plan) throw new UserError("The selected plan no longer exists.");
    const cycle = str(fd, "cycle") === "YEARLY" ? "YEARLY" : "MONTHLY";
    const amount = round2(numOf(fd, "amount", NaN));
    if (!Number.isFinite(amount) || amount <= 0) throw new UserError("Enter the amount received (greater than zero).");
    const startDate = parseDate(str(fd, "startDate"));
    if (!startDate) throw new UserError("Choose the start date of the paid period.");
    const endDate = periodEnd(startDate, cycle);
    if (endDate <= new Date()) throw new UserError("That period has already ended. Choose a start date whose period is still running.");

    // Whatever was running on the start date is replaced: trials always, paid periods only when the plan changes (a renewal keeps both).
    const overlapping = await db.subscription.findMany({ where: { companyId, status: "ACTIVE", startDate: { lte: startDate }, endDate: { gt: startDate } } });
    const superseded = overlapping.filter((o) => o.cycle === "TRIAL" || o.planId !== plan.id).map((o) => o.id);
    await db.$transaction([
      db.subscription.updateMany({ where: { id: { in: superseded } }, data: { status: "EXPIRED" } }),
      db.subscription.updateMany({ where: { companyId, status: "ACTIVE", cycle: "TRIAL" }, data: { status: "EXPIRED" } }),
      db.subscription.create({ data: { companyId, planId: plan.id, amount, currency: plan.currency, cycle, startDate, endDate, status: "ACTIVE", reference: optStr(fd, "reference"), notes: optStr(fd, "notes") } }),
      db.company.update({ where: { id: companyId }, data: { status: "ACTIVE", planId: plan.id } }),
    ]);

    const period = `${fmtDate(startDate)} to ${fmtDate(endDate)}`;
    await notifyAdmins(companyId, { title: `Payment received: ${plan.name} plan is active`, body: `${money(amount, plan.currency)} for ${period}.`, link: "/settings/billing", type: "SUCCESS" });
    const owner = await ownerOf(companyId);
    if (owner) await sendMail({ to: owner.email, companyId, subject: "NexHR payment received", text: `Hi ${owner.name},\n\nWe have recorded a payment of ${money(amount, plan.currency)} for "${company.name}".\n\nPlan: ${plan.name} (${cycle === "YEARLY" ? "yearly" : "monthly"})\nPeriod: ${period}${str(fd, "reference") ? `\nReference: ${str(fd, "reference")}` : ""}\n\nThank you for choosing NexHR.` });
    await platformAudit(s, "PAYMENT", "Subscription", null, `Payment of ${money(amount, plan.currency)} recorded: ${plan.name} ${cycle.toLowerCase()}, ${period}`, companyId);
    refresh(companyId);
    return `Payment recorded. ${company.name} is active on ${plan.name} until ${fmtDate(endDate)}`;
  });
}

export async function cancelSubscription(subscriptionId: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    const sub = await db.subscription.findUnique({ where: { id: subscriptionId }, include: { plan: { select: { name: true } } } });
    if (!sub) throw new UserError("This subscription no longer exists.");
    if (sub.status !== "ACTIVE" && sub.status !== "PENDING") throw new UserError("Only an active or pending subscription can be cancelled.");
    await db.subscription.update({ where: { id: sub.id }, data: { status: "CANCELLED" } });
    await platformAudit(s, "SUBSCRIPTION_CANCEL", "Subscription", sub.id, `${sub.plan.name} subscription (${fmtDate(dayOf(sub.startDate, PLATFORM_TZ))} to ${fmtDate(dayOf(sub.endDate, PLATFORM_TZ))}) cancelled`, sub.companyId);
    refresh(sub.companyId);
    return "Subscription cancelled";
  });
}

/** Sets a temporary password for the company owner. The password is returned once in `data.password` and never stored in clear. */
export async function resetOwnerPassword(companyId: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    const company = await companyOrThrow(companyId);
    const owner = await ownerOf(companyId);
    if (!owner) throw new UserError("This company has no owner account.");
    const password = tempPassword();
    await db.user.update({ where: { id: owner.id }, data: { passwordHash: await bcrypt.hash(password, 10), mustChangePassword: true, isActive: true, resetToken: null, resetExpiresAt: null } });
    await sendMail({ to: owner.email, companyId, subject: "Your NexHR password was reset", text: `Hi ${owner.name},\n\nThe NexHR team has reset the password of your account for "${company.name}". Use the temporary password shared with you to sign in at ${appUrl("/login")}; you will be asked to choose a new one.\n\nIf you did not ask for this, please contact us.` });
    await platformAudit(s, "PASSWORD_RESET", "User", owner.id, `Owner password reset for ${owner.email}`, companyId);
    return { message: "Temporary password created", data: { password, email: owner.email } };
  });
}

export async function deleteCompany(companyId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    const company = await companyOrThrow(companyId);
    if (str(fd, "confirm") !== company.name) throw new UserError("The name you typed does not match. Type the company name exactly to confirm.");
    // Rows that reference tenant lookups with a restricting foreign key go first; everything else cascades from the company.
    await db.$transaction([
      db.salaryStructureLine.deleteMany({ where: { structure: { employee: { companyId } } } }),
      db.leaveRequest.deleteMany({ where: { companyId } }),
      db.expenseClaim.deleteMany({ where: { companyId } }),
      db.emailLog.deleteMany({ where: { companyId } }),
      db.company.delete({ where: { id: companyId } }),
    ]);
    await platformAudit(s, "DELETE", "Company", companyId, `Company ${company.name} (${company.slug}) and all of its data deleted`, null);
    revalidatePath("/platform", "layout");
    redirect("/platform/companies?deleted=1");
  });
}

// ───────────────────────────── Plans ─────────────────────────────

export async function savePlan(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("plans");
    const id = str(fd, "id");
    const code = reqStr(fd, "code", "Code").replace(/[^A-Za-z0-9_-]/g, "");
    if (!code) throw new UserError("The code may contain letters, digits, dashes and underscores only.");
    const name = reqStr(fd, "name", "Name");
    const priceMonthly = round2(numOf(fd, "priceMonthly", 0));
    const priceYearly = round2(numOf(fd, "priceYearly", 0));
    if (priceMonthly < 0 || priceYearly < 0) throw new UserError("Prices cannot be negative.");
    const maxEmployees = Math.round(numOf(fd, "maxEmployees", 10));
    if (maxEmployees < 1) throw new UserError("The employee limit must be at least 1.");
    const currency = (str(fd, "currency") || "PKR").toUpperCase().slice(0, 5);
    const features = str(fd, "features").split(/\r?\n/).map((f) => f.trim()).filter(Boolean);
    const data = { code, name, description: optStr(fd, "description"), priceMonthly, priceYearly, currency, maxEmployees, features, isActive: bool(fd, "isActive"), sortOrder: Math.round(numOf(fd, "sortOrder", 0)) };

    const clash = await db.plan.findUnique({ where: { code } });
    if (clash && clash.id !== id) throw new UserError(`Another plan already uses the code ${code}.`);
    if (id) {
      if (!(await db.plan.findUnique({ where: { id } }))) throw new UserError("This plan no longer exists.");
      await db.plan.update({ where: { id }, data });
    } else await db.plan.create({ data });
    await platformAudit(s, id ? "UPDATE" : "CREATE", "Plan", id || null, `Plan ${name} (${code}) ${id ? "updated" : "created"}`);
    refresh();
    // Plans appear on the public site (home, pricing, sign-up) and in every tenant billing page: refresh them all now.
    revalidatePath("/", "layout"); clearPublicCache();
    return id ? "Plan updated" : "Plan created";
  });
}

export async function deletePlan(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("plans");
    const plan = await db.plan.findUnique({ where: { id }, include: { _count: { select: { companies: true, subscriptions: true } } } });
    if (!plan) throw new UserError("This plan no longer exists.");
    if (plan._count.companies > 0) throw new UserError(`${plan._count.companies} compan${plan._count.companies === 1 ? "y is" : "ies are"} on this plan. Move them to another plan first, or mark the plan inactive.`);
    if (plan._count.subscriptions > 0) throw new UserError("This plan appears in the subscription history, so it cannot be deleted. Mark it inactive instead.");
    await db.plan.delete({ where: { id } });
    await platformAudit(s, "DELETE", "Plan", id, `Plan ${plan.name} (${plan.code}) deleted`);
    refresh();
    // Plans appear on the public site (home, pricing, sign-up) and in every tenant billing page: refresh them all now.
    revalidatePath("/", "layout"); clearPublicCache();
    return "Plan deleted";
  });
}

// ───────────────────────────── System ─────────────────────────────

export async function addSuperAdmin(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    const name = reqStr(fd, "name", "Name");
    const email = reqStr(fd, "email", "E-mail").toLowerCase();
    if (!EMAIL_RE.test(email)) throw new UserError("Enter a valid e-mail address.");
    const password = reqStr(fd, "password", "Password");
    if (password.length < 8) throw new UserError("The password must be at least 8 characters.");
    if (await db.user.findUnique({ where: { email } })) throw new UserError("An account with this e-mail already exists.");
    const limited = str(fd, "access") === "ADMIN";
    const sections = limited ? cleanSections(fd.getAll("sections").map(String)) : [];
    if (limited && sections.length === 0) throw new UserError("Tick at least one section this admin may open.");
    const user = await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 10), role: "SUPER_ADMIN", companyId: null, platformRole: limited ? "ADMIN" : "OWNER", platformSections: sections } });
    await platformAudit(s, "CREATE", "User", user.id, limited ? `Admin ${email} added (${sections.join(", ")})` : `Super admin ${email} added`);
    refresh();
    return limited ? "Admin added" : "Super admin added";
  });
}

export async function setSuperAdminActive(userId: string, active: boolean): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    if (userId === s.userId) throw new UserError("You cannot deactivate your own account.");
    const user = await db.user.findFirst({ where: { id: userId, role: "SUPER_ADMIN" } });
    if (!user) throw new UserError("This super admin no longer exists.");
    await db.user.update({ where: { id: user.id }, data: { isActive: active === true } });
    await platformAudit(s, "UPDATE", "User", user.id, `Super admin ${user.email} ${active ? "re-activated" : "deactivated"}`);
    refresh();
    return active ? "Account re-activated" : "Account deactivated";
  });
}

export async function changeOwnPassword(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform();
    const next = reqStr(fd, "password", "New password");
    if (next.length < 8) throw new UserError("The new password must be at least 8 characters.");
    if (next !== str(fd, "confirm")) throw new UserError("The two passwords do not match.");
    const user = await db.user.findUniqueOrThrow({ where: { id: s.userId } });
    if (!(await bcrypt.compare(str(fd, "current"), user.passwordHash))) throw new UserError("Your current password is incorrect.");
    await db.user.update({ where: { id: s.userId }, data: { passwordHash: await bcrypt.hash(next, 10), mustChangePassword: false } });
    await platformAudit(s, "PASSWORD_CHANGE", "User", s.userId, "Super admin changed their own password");
    return "Password updated";
  });
}

/** Runs one automation job now for every active / trial company. */
export async function runAutomationJob(jobId: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("system");
    const job = JOBS.find((j) => j.id === jobId);
    if (!job) throw new UserError("Unknown automation job.");
    const r = await runJob(job, "MANUAL");
    await platformAudit(s, "RUN_JOB", "AutomationRun", null, `Ran ${job.name} for all companies: ${r.status}`);
    refresh();
    if (r.status !== "SUCCESS") throw new UserError(`${job.name} finished with errors. See the run history for details.`);
    return `${job.name} finished: ${r.summary.slice(0, 120)}`;
  });
}

/** Changes a company's workspace address (its subdomain). The old address stops working immediately. */
export async function changeCompanySlug(companyId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    const company = await db.company.findUnique({ where: { id: companyId }, select: { name: true, slug: true } });
    if (!company) throw new UserError("Company not found.");
    const slug = await claimSlug(reqStr(fd, "slug", "Workspace address"), companyId);
    if (slug === company.slug) return "The workspace address is unchanged";
    await db.company.update({ where: { id: companyId }, data: { slug } });
    await platformAudit(s, "UPDATE", "Company", companyId, `Workspace address of ${company.name} changed from ${company.slug} to ${slug}`, companyId);
    revalidatePath("/platform", "layout");
    return `Workspace address changed to ${slug}`;
  });
}

/** Edits a company's basic details from the console: name, workspace address, plan and contact details. */
export async function updateCompany(companyId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("companies");
    const company = await db.company.findUnique({ where: { id: companyId } });
    if (!company) throw new UserError("Company not found.");
    const name = reqStr(fd, "name", "Company name");
    const slug = await claimSlug(reqStr(fd, "slug", "Workspace address"), companyId);
    const planId = optStr(fd, "planId");
    if (planId && !(await db.plan.findUnique({ where: { id: planId }, select: { id: true } }))) throw new UserError("Plan not found.");
    const email = optStr(fd, "email");
    if (email && !EMAIL_RE.test(email)) throw new UserError("Enter a valid company e-mail address.");
    await db.company.update({
      where: { id: companyId },
      data: { name, slug, planId: planId ?? company.planId, email, phone: optStr(fd, "phone"), city: optStr(fd, "city"), country: optStr(fd, "country") ?? "", industry: optStr(fd, "industry"), size: optStr(fd, "size") },
    });
    const changes = [name !== company.name && `name to ${name}`, slug !== company.slug && `address to ${slug}`, planId && planId !== company.planId && "plan"].filter(Boolean).join(", ");
    await platformAudit(s, "UPDATE", "Company", companyId, `Company ${company.name} edited${changes ? ` (${changes})` : ""}`, companyId);
    revalidatePath("/platform", "layout");
    return "Company updated";
  });
}

// ───────────── Customer reviews for the public site ─────────────

export async function saveTestimonial(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("reviews");
    const id = str(fd, "id");
    const name = reqStr(fd, "name", "Customer name"), quote = reqStr(fd, "quote", "Review");
    if (quote.length > 600) throw new UserError("Please keep the review under 600 characters.");
    const rating = Math.round(numOf(fd, "rating", 5));
    if (rating < 1 || rating > 5) throw new UserError("The rating must be between 1 and 5.");
    const data = { name, quote, rating, role: optStr(fd, "role"), company: optStr(fd, "company"), headline: optStr(fd, "headline"), sortOrder: Math.round(numOf(fd, "sortOrder", 0)), isPublished: bool(fd, "isPublished") };
    if (id) await db.testimonial.update({ where: { id }, data }); else await db.testimonial.create({ data });
    await platformAudit(s, id ? "UPDATE" : "CREATE", "Testimonial", id || null, `${id ? "Updated" : "Added"} review by ${name}${data.isPublished ? " (published)" : ""}`);
    revalidatePath("/", "layout"); clearPublicCache();
    return data.isPublished ? "Saved and published on the website" : "Saved as a draft";
  });
}
export async function setTestimonialPublished(id: string, published: boolean): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("reviews");
    const t = await db.testimonial.update({ where: { id }, data: { isPublished: published } });
    await platformAudit(s, "UPDATE", "Testimonial", id, `${published ? "Published" : "Unpublished"} review by ${t.name}`);
    revalidatePath("/", "layout"); clearPublicCache();
    return published ? "Published on the website" : "Removed from the website";
  });
}
export async function deleteTestimonial(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("reviews");
    const t = await db.testimonial.delete({ where: { id } });
    await platformAudit(s, "DELETE", "Testimonial", id, `Deleted review by ${t.name}`);
    revalidatePath("/", "layout"); clearPublicCache();
    return "Review deleted";
  });
}

// ── Chat leads (website AI assistant) ──
export async function setChatLeadStatus(id: string, status: "NEW" | "CONTACTED" | "CLOSED"): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("leads");
    const lead = await db.chatLead.update({ where: { id }, data: { status } });
    await platformAudit(s, "UPDATE", "ChatLead", id, `Marked chat lead ${lead.name} as ${status.toLowerCase()}`);
    revalidatePath("/platform/leads");
    return status === "CONTACTED" ? "Marked as contacted" : status === "CLOSED" ? "Lead closed" : "Lead reopened";
  });
}
export async function deleteChatLead(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("leads");
    const lead = await db.chatLead.delete({ where: { id } });
    await platformAudit(s, "DELETE", "ChatLead", id, `Deleted chat lead ${lead.name}`);
    revalidatePath("/platform/leads");
    return "Lead deleted";
  });
}

// ── Website offer pop-ups ──
function offerFields(fd: FormData) {
  const template = templateOf(str(fd, "template")).key;
  const ends = str(fd, "endsOn");
  if (ends && !/^\d{4}-\d{2}-\d{2}$/.test(ends)) throw new UserError("Please pick a valid end date.");
  const secondaryLabel = optStr(fd, "secondaryLabel");
  const primaryHref = str(fd, "primaryHref") || "/register", secondaryHref = optStr(fd, "secondaryHref");
  for (const [label, href] of [["Main button link", primaryHref], ["Second button link", secondaryHref]] as const) {
    if (href && safeHref(href, "") === "") throw new UserError(`${label} must be a page on this site (like /pricing) or a full https:// address.`);
  }
  if (secondaryLabel && !secondaryHref) throw new UserError("Add a link for the second button, or clear its label.");
  return {
    name: reqStr(fd, "name", "Name").slice(0, 80), template, placement: placementOf(str(fd, "placement")),
    badge: optStr(fd, "badge")?.slice(0, 40) ?? null, title: reqStr(fd, "title", "Headline").slice(0, 120), highlight: optStr(fd, "highlight")?.slice(0, 120) ?? null,
    text: optStr(fd, "text")?.slice(0, 300) ?? null, bigText: optStr(fd, "bigText")?.slice(0, 8) ?? null, bigLabel: optStr(fd, "bigLabel")?.slice(0, 40) ?? null,
    code: optStr(fd, "code")?.slice(0, 24) ?? null,
    // The offer runs through the end of the chosen day (UTC).
    endsAt: ends ? new Date(`${ends}T23:59:59.000Z`) : null,
    bullets: textToBullets(str(fd, "bullets")) as unknown as Prisma.InputJsonValue,
    primaryLabel: (str(fd, "primaryLabel") || "Start free trial").slice(0, 40), primaryHref,
    secondaryLabel: secondaryLabel?.slice(0, 40) ?? null, secondaryHref: secondaryLabel ? secondaryHref : null,
    showOnPlans: bool(fd, "showOnPlans"),
  };
}
export async function saveOffer(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("offers");
    const id = str(fd, "id");
    const data = offerFields(fd);
    if (data.showOnPlans && !/^\s*\d{1,2}(\.\d+)?\s*%/.test(data.bigText ?? "")) throw new UserError('To show the discount on the plans, the big figure must be a percentage such as "40%".');
    if (id) {
      const before = await db.offer.findUnique({ where: { id }, select: { isActive: true } });
      await db.$transaction([
        // Moving a live offer to the other slot takes that slot over.
        ...(before?.isActive ? [db.offer.updateMany({ where: { isActive: true, placement: { in: PLACEMENT_ALIASES[data.placement] }, id: { not: id } }, data: { isActive: false } })] : []),
        db.offer.update({ where: { id }, data }),
      ]);
    } else await db.offer.create({ data });
    await platformAudit(s, id ? "UPDATE" : "CREATE", "Offer", id || null, `${id ? "Updated" : "Created"} website offer "${data.name}"`);
    revalidatePath("/platform/offers"); revalidatePath("/", "layout"); clearPublicCache();
    return id ? "Offer saved" : "Offer created as a draft";
  });
}
/** Starts a new draft from a layout's starter content. */
export async function addOfferFromTemplate(template: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("offers");
    const t = templateOf(template);
    const { bullets, ...rest } = t.starter;
    // A deadline offer needs a date to count down to: start with two weeks from now.
    const endsAt = t.key === "deadline" || t.key === "glow" ? new Date(Date.now() + 14 * 86_400_000) : null;
    await db.offer.create({ data: { ...rest, template: t.key, placement: "section", endsAt, bullets: bullets as unknown as Prisma.InputJsonValue } });
    await platformAudit(s, "CREATE", "Offer", null, `Added website offer from the "${t.label}" layout`);
    revalidatePath("/platform/offers"); revalidatePath("/", "layout"); clearPublicCache();
    return "Added as a draft. Edit it, then activate it.";
  });
}
/** Activating an offer switches off the other offer in the same slot: the website shows one offer per placement. */
export async function setOfferActive(id: string, active: boolean): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("offers");
    const offer = await db.offer.findUnique({ where: { id } });
    if (!offer) throw new UserError("This offer no longer exists.");
    if (active && offer.endsAt && offer.endsAt <= new Date()) throw new UserError("This offer's end date has passed. Change the date first.");
    await db.$transaction([
      ...(active ? [db.offer.updateMany({ where: { isActive: true, placement: { in: PLACEMENT_ALIASES[placementOf(offer.placement)] }, id: { not: id } }, data: { isActive: false } })] : []),
      db.offer.update({ where: { id }, data: { isActive: active } }),
    ]);
    await platformAudit(s, "UPDATE", "Offer", id, `${active ? "Activated" : "Switched off"} website offer "${offer.name}"`);
    revalidatePath("/platform/offers"); revalidatePath("/", "layout"); clearPublicCache();
    return active ? "This offer is now live on the website" : "Offer switched off";
  });
}
export async function deleteOffer(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("offers");
    const offer = await db.offer.delete({ where: { id } });
    await platformAudit(s, "DELETE", "Offer", id, `Deleted website offer "${offer.name}"`);
    revalidatePath("/platform/offers"); revalidatePath("/", "layout"); clearPublicCache();
    return "Offer deleted";
  });
}

/** Swaps which live offer is the 1st pop-up and which is the 2nd. */
export async function swapOfferOrder(): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("offers");
    const live = await db.offer.findMany({ where: { isActive: true }, select: { id: true, placement: true } });
    if (live.length === 0) throw new UserError("Activate an offer first.");
    await db.$transaction(live.map((o) => db.offer.update({ where: { id: o.id }, data: { placement: placementOf(o.placement) === "section" ? "second" : "section" } })));
    await platformAudit(s, "UPDATE", "Offer", null, "Swapped the 1st and 2nd website pop-ups");
    revalidatePath("/platform/offers"); revalidatePath("/", "layout"); clearPublicCache();
    return "Order swapped";
  });
}

/** Owner only: change whether a console user is an owner or a limited admin, and which sections an admin may open. */
export async function setPlatformAccess(userId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    if (userId === s.userId) throw new UserError("You cannot change your own access.");
    const user = await db.user.findFirst({ where: { id: userId, role: "SUPER_ADMIN" } });
    if (!user) throw new UserError("This account no longer exists.");
    const limited = str(fd, "access") === "ADMIN";
    const sections = limited ? cleanSections(fd.getAll("sections").map(String)) : [];
    if (limited && sections.length === 0) throw new UserError("Tick at least one section this admin may open.");
    await db.user.update({ where: { id: user.id }, data: { platformRole: limited ? "ADMIN" : "OWNER", platformSections: sections } });
    await platformAudit(s, "UPDATE", "User", user.id, limited ? `Access of ${user.email} set to admin (${sections.join(", ")})` : `Access of ${user.email} set to super admin`);
    refresh();
    return "Access updated";
  });
}

/** The signed-in console user changes the name shown in the console. */
export async function changeOwnName(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform();
    const name = reqStr(fd, "name", "Name").slice(0, 120);
    if (name.length < 2) throw new UserError("Please enter your name.");
    await db.user.update({ where: { id: s.userId }, data: { name } });
    await platformAudit(s, "UPDATE", "User", s.userId, `Console user renamed to ${name}`);
    revalidatePath("/platform", "layout");
    return "Name updated";
  });
}

/** Switch off two-step verification for a console user who lost their phone (super admin only). */
export async function resetConsoleTwoStep(userId: string): Promise<ActionResult> {
  return act(async () => {
    const s = await requirePlatform("owner");
    if (userId === s.userId) throw new UserError("Switch your own two-step verification off from My account.");
    const user = await db.user.findFirst({ where: { id: userId, role: "SUPER_ADMIN" } });
    if (!user) throw new UserError("This account no longer exists.");
    await db.user.update({ where: { id: user.id }, data: { totpEnabled: false, totpSecret: null, totpRecovery: [], totpLastStep: null } });
    await platformAudit(s, "UPDATE", "User", user.id, `Two-step verification switched off for ${user.email}`);
    refresh();
    return `Two-step verification is off for ${user.name}`;
  });
}
