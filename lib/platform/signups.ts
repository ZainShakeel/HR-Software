import type { Prisma } from "@prisma/client";
import { parseDate } from "@/lib/dates";

/** Shared filters for the sign-ups screen and its CSV export. */
export function signupFilters(sp: Record<string, string | undefined>) {
  const q = (sp.q ?? "").trim();
  const status = sp.status ?? "";
  const from = parseDate(sp.from), to = parseDate(sp.to);
  const and: Prisma.CompanyWhereInput[] = [];
  if (q) and.push({ OR: [
    { name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }, { city: { contains: q, mode: "insensitive" } }, { country: { contains: q, mode: "insensitive" } },
    { users: { some: { role: "OWNER", OR: [{ email: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }] } } },
  ] });
  if (status === "TRIAL" || status === "ACTIVE" || status === "SUSPENDED" || status === "CANCELLED") and.push({ status });
  if (status === "EXPIRED") and.push({ status: "TRIAL", trialEndsAt: { lt: new Date() } });
  if (from) and.push({ createdAt: { gte: from } });
  if (to) and.push({ createdAt: { lt: new Date(to.getTime() + 86_400_000) } });
  return { where: (and.length ? { AND: and } : {}) as Prisma.CompanyWhereInput, q, status, from: sp.from ?? "", to: sp.to ?? "" };
}
