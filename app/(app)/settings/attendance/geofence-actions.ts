"use server";
import { revalidatePath } from "next/cache";
import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import { act, bool, numOf, str, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit } from "@/lib/notify";

const MODES = ["DEFAULT", "REQUIRED", "EXEMPT"];
const MODE_LABEL: Record<string, string> = { DEFAULT: "follow the company setting", REQUIRED: "always inside the office radius", EXEMPT: "may check in from anywhere" };
const done = () => { revalidatePath("/settings/attendance"); revalidatePath("/attendance"); revalidatePath("/dashboard"); };

/** Company-wide geofencing switches. */
export async function saveGeofencePolicy(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const on = bool(fd, "geofenceRequired");
    await db.companySettings.upsert({
      where: { companyId: s.companyId },
      update: { geofenceRequired: on, geofenceCheckOut: bool(fd, "geofenceCheckOut"), allowRemoteCheckIn: bool(fd, "allowRemoteCheckIn") },
      create: { companyId: s.companyId, geofenceRequired: on, geofenceCheckOut: bool(fd, "geofenceCheckOut"), allowRemoteCheckIn: bool(fd, "allowRemoteCheckIn") },
    });
    await audit(s, "UPDATE", "CompanySettings", null, `Geofencing turned ${on ? "on" : "off"}`);
    done();
    return `Geofencing is ${on ? "on" : "off"}`;
  });
}

/** Office location and radius (entered in kilometres) for one branch. */
export async function saveBranchFence(branchId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const branch = await db.branch.findFirst({ where: { id: branchId, companyId: s.companyId } });
    if (!branch) throw new UserError("Branch not found.");
    const latS = str(fd, "latitude"), lngS = str(fd, "longitude");
    const clear = !latS && !lngS;
    const lat = Number(latS), lng = Number(lngS);
    if (!clear && (!latS || !lngS || isNaN(lat) || isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)) throw new UserError("Enter a valid latitude (-90 to 90) and longitude (-180 to 180), or use your current location.");
    const km = numOf(fd, "radiusKm", branch.radius / 1000);
    if (!(km >= 0.02 && km <= 50)) throw new UserError("The radius must be between 0.02 km (20 m) and 50 km.");
    await db.branch.update({ where: { id: branchId }, data: { latitude: clear ? null : lat, longitude: clear ? null : lng, radius: Math.round(km * 1000) } });
    await audit(s, "UPDATE", "Branch", branchId, clear ? `Removed the office location of ${branch.name}` : `Set the geofence of ${branch.name} to ${km} km`);
    done();
    return clear ? "Office location removed" : `Geofence saved: ${km} km around ${branch.name}`;
  });
}

/** One person's rule. */
export async function setEmployeeGeofence(employeeId: string, mode: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    if (!MODES.includes(mode)) throw new UserError("Unknown geofence rule.");
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId }, select: { firstName: true, lastName: true } });
    if (!emp) throw new UserError("Employee not found.");
    await db.employee.update({ where: { id: employeeId }, data: { geofenceMode: mode } });
    await audit(s, "UPDATE", "Employee", employeeId, `Geofence rule for ${emp.firstName} ${emp.lastName}: ${MODE_LABEL[mode]}`);
    done();
    return `${emp.firstName} ${emp.lastName}: ${MODE_LABEL[mode]}`;
  });
}

/** The same rule for everyone with a role group: ADMINS (owner + HR admins), MANAGERS or EMPLOYEES. */
export async function setRoleGeofence(group: string, mode: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    if (!MODES.includes(mode)) throw new UserError("Unknown geofence rule.");
    const roles: Role[] | null = group === "ADMINS" ? ["OWNER", "HR_ADMIN"] : group === "MANAGERS" ? ["MANAGER"] : group === "EMPLOYEES" ? ["EMPLOYEE"] : null;
    if (!roles) throw new UserError("Unknown group.");
    const r = await db.employee.updateMany({ where: { companyId: s.companyId, status: { in: ["ACTIVE", "PROBATION", "NOTICE_PERIOD"] }, user: { role: { in: roles } } }, data: { geofenceMode: mode } });
    const label = group === "ADMINS" ? "Admins and HR" : group === "MANAGERS" ? "Managers" : "Employees";
    await audit(s, "UPDATE", "Employee", null, `Geofence rule for ${label}: ${MODE_LABEL[mode]} (${r.count} people)`);
    done();
    return `${label}: ${MODE_LABEL[mode]} (${r.count} ${r.count === 1 ? "person" : "people"})`;
  });
}
