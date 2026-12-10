import { redirect } from "next/navigation";
import { db } from "./db";
import { requireSession, type Session } from "./session";
import { UserError } from "./action";
import { delegatedFromIds } from "./delegation";

/** OWNER and HR_ADMIN run the whole company workspace. */
export const isAdmin = (s: Pick<Session, "role">) => s.role === "OWNER" || s.role === "HR_ADMIN";

/**
 * Ids of everyone reporting (directly or indirectly) to the session's employee, plus the teams of managers who have
 * handed their approvals to this person while they are away (lib/delegation). The person's own id is never included.
 */
export async function getTeamIds(s: Session): Promise<string[]> {
  if (!s.employeeId) return [];
  const [all, covering] = await Promise.all([
    db.employee.findMany({ where: { companyId: s.companyId }, select: { id: true, managerId: true } }),
    delegatedFromIds(s.companyId, s.employeeId, s.company.timezone),
  ]);
  const seen = new Set<string>([s.employeeId, ...covering]);
  const out: string[] = [];
  let frontier = [s.employeeId, ...covering];
  while (frontier.length) {
    const next = all.filter((e) => e.managerId && frontier.includes(e.managerId) && !seen.has(e.id)).map((e) => e.id);
    next.forEach((id) => seen.add(id));
    out.push(...next);
    frontier = next;
  }
  return out;
}
export async function isManager(s: Session): Promise<boolean> {
  if (!s.employeeId) return false;
  if ((await db.employee.count({ where: { companyId: s.companyId, managerId: s.employeeId } })) > 0) return true;
  return (await delegatedFromIds(s.companyId, s.employeeId, s.company.timezone)).length > 0;
}
/** Admins manage everyone; managers manage their reporting line. */
export async function canManage(s: Session, employeeId: string): Promise<boolean> {
  if (isAdmin(s)) return (await db.employee.count({ where: { id: employeeId, companyId: s.companyId } })) > 0;
  return (await getTeamIds(s)).includes(employeeId);
}
/** Admin, the employee themselves, or their manager chain. */
export async function canView(s: Session, employeeId: string): Promise<boolean> {
  return s.employeeId === employeeId || (await canManage(s, employeeId));
}

/** Page guard: `const s = await requireAdmin()` — non-admins are sent to the dashboard. */
export async function requireAdmin(): Promise<Session> {
  const s = await requireSession();
  if (!isAdmin(s)) redirect("/dashboard");
  return s;
}
/** Action guard: throws a friendly error instead of redirecting. */
export async function assertAdmin(): Promise<Session> {
  const s = await requireSession();
  if (!isAdmin(s)) throw new UserError("You do not have permission to do this.");
  return s;
}
export async function assertCanManage(employeeId: string): Promise<Session> {
  const s = await requireSession();
  if (!(await canManage(s, employeeId))) throw new UserError("You do not have permission to do this.");
  return s;
}
/** The signed-in user's employee id, or a friendly error (owner accounts may not have one). */
export function myEmployeeId(s: Session): string {
  if (!s.employeeId) throw new UserError("Your account is not linked to an employee profile.");
  return s.employeeId;
}
