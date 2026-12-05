"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { act, bool, numOf, optStr, reqStr, str, UserError, type ActionResult } from "@/lib/action";
import { assertAdmin } from "@/lib/permissions";
import { audit, notifyEmployees } from "@/lib/notify";
import { fmtDate, monthName, monthRange, parseDate } from "@/lib/dates";
import { fullName, money, round2 } from "@/lib/format";
import { setSalaryStructure } from "@/lib/employees";
import { approvePayroll, deletePayrollRun, generatePayroll, markPayrollPaid } from "@/lib/payroll/engine";
import { emailPayslips } from "@/lib/payroll/email";

const period = (r: { month: number; year: number }) => `${monthName(r.month)} ${r.year}`;

async function ownRun(companyId: string, id: string) {
  const run = await db.payrollRun.findFirst({ where: { id, companyId } });
  if (!run) throw new UserError("Payroll run not found.");
  return run;
}
function readPeriod(fd: FormData) {
  const month = numOf(fd, "month"), year = numOf(fd, "year");
  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 2000 || year > 2100) throw new UserError("Please choose a valid month and year.");
  return { month, year };
}

// ───────────── Payroll runs ─────────────

export async function runPayroll(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const { month, year } = readPeriod(fd);
    const run = await generatePayroll(s.companyId, year, month, s.name);
    await audit(s, "CREATE", "PayrollRun", run.id, `Generated draft payroll for ${period(run)} (${run.employeeCount} employees, net ${money(run.totalNet, s.company.currency)})`);
    revalidatePath("/payroll");
    redirect(`/payroll/runs/${run.id}`);
  });
}

export async function recalculateRun(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    const fresh = await generatePayroll(s.companyId, run.year, run.month, s.name);
    await audit(s, "UPDATE", "PayrollRun", id, `Recalculated payroll for ${period(run)} (net ${money(fresh.totalNet, s.company.currency)})`);
    revalidatePath("/payroll");
    revalidatePath(`/payroll/runs/${id}`);
    return `Payroll recalculated for ${fresh.employeeCount} employees`;
  });
}

export async function approveRun(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    await approvePayroll(id, s.name);
    await audit(s, "APPROVE", "PayrollRun", id, `Approved payroll for ${period(run)} (net ${money(run.totalNet, s.company.currency)})`);
    revalidatePath("/payroll");
    revalidatePath(`/payroll/runs/${id}`);
    return "Payroll approved. Payslips are now visible to employees.";
  });
}

export async function reopenRun(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    if (run.status === "PAID") throw new UserError("A paid payroll cannot be reopened.");
    const done = await db.payrollRun.updateMany({ where: { id, companyId: s.companyId, status: "APPROVED" }, data: { status: "DRAFT", approvedByName: null, approvedAt: null } });
    if (done.count === 0) throw new UserError("Only an approved payroll can be reopened.");
    await audit(s, "UPDATE", "PayrollRun", id, `Reopened payroll for ${period(run)} as draft`);
    revalidatePath("/payroll");
    revalidatePath(`/payroll/runs/${id}`);
    return "Payroll reopened as a draft";
  });
}

export async function markRunPaid(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    await markPayrollPaid(id, s.name);
    // Payslip e-mails go out after the page has answered, so a large company does not keep the admin waiting.
    after(() => emailPayslips(id).catch((e) => console.error("[payroll] payslip e-mails", e)));
    await audit(s, "UPDATE", "PayrollRun", id, `Marked payroll for ${period(run)} as paid (net ${money(run.totalNet, s.company.currency)})`);
    revalidatePath("/payroll");
    revalidatePath(`/payroll/runs/${id}`);
    revalidatePath("/loans");
    revalidatePath("/expenses");
    return "Payroll marked as paid. Employees have been notified.";
  });
}

export async function deleteRun(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    await deletePayrollRun(id);
    await audit(s, "DELETE", "PayrollRun", id, `Deleted draft payroll for ${period(run)}`);
    revalidatePath("/payroll");
    return `Draft payroll for ${period(run)} deleted`;
  });
}

// ───────────── Salaries ─────────────

export async function saveSalary(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const employeeId = reqStr(fd, "employeeId", "Employee");
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId } });
    if (!emp) throw new UserError("Employee not found.");
    const basic = round2(numOf(fd, "basic"));
    if (!(basic > 0)) throw new UserError("Basic salary must be greater than zero.");
    const effectiveFrom = parseDate(fd.get("effectiveFrom"));
    if (!effectiveFrom) throw new UserError("Effective-from date is required.");
    if (effectiveFrom < emp.joinDate) throw new UserError(`The effective date cannot be before the joining date (${fmtDate(emp.joinDate)}).`);

    const components = await db.salaryComponent.findMany({ where: { companyId: s.companyId, isActive: true } });
    const lines: { componentId: string; amount: number }[] = [];
    for (const c of components) {
      const raw = str(fd, `comp_${c.id}`);
      if (raw === "") continue;
      const amount = round2(Number(raw.replace(/,/g, "")));
      if (isNaN(amount) || amount < 0) throw new UserError(`${c.name} must be a positive amount.`);
      if (amount > 0) lines.push({ componentId: c.id, amount });
    }
    const previous = await db.salaryStructure.findFirst({ where: { employeeId, isCurrent: true }, orderBy: { effectiveFrom: "desc" } });
    const created = await setSalaryStructure(employeeId, basic, lines, effectiveFrom, optStr(fd, "note"));

    const cur = s.company.currency;
    await db.jobHistory.create({
      data: {
        employeeId, type: "SALARY_REVISION", effectiveDate: effectiveFrom, fromValue: previous ? money(previous.gross, cur) : null, toValue: money(created.gross, cur),
        note: optStr(fd, "note") ?? (previous ? "Salary revised" : "Initial salary"), createdByName: s.name,
      },
    });
    await notifyEmployees([employeeId], {
      title: previous ? "Your salary has been revised" : "Your salary structure has been set",
      body: `Monthly gross ${money(created.gross, cur)}, effective ${fmtDate(effectiveFrom)}.`, link: "/payroll", type: "INFO",
    });
    await audit(s, previous ? "UPDATE" : "CREATE", "SalaryStructure", created.id, `${previous ? "Revised" : "Set"} salary of ${fullName(emp)} (${emp.code}): ${previous ? `${money(previous.gross, cur)} → ` : ""}${money(created.gross, cur)} gross from ${fmtDate(effectiveFrom)}`);
    revalidatePath("/payroll");
    return `Salary saved for ${fullName(emp)}`;
  });
}

// ───────────── Adjustments ─────────────

async function assertPeriodOpen(companyId: string, month: number, year: number) {
  const run = await db.payrollRun.findUnique({ where: { companyId_month_year: { companyId, month, year } }, select: { status: true } });
  if (run && run.status !== "DRAFT") {
    throw new UserError(`Payroll for ${monthName(month)} ${year} is already ${run.status === "PAID" ? "paid" : "approved"}. ${run.status === "PAID" ? "Add the adjustment to a later month." : "Reopen it as a draft or use a later month."}`);
  }
  return run;
}
function readAdjustment(fd: FormData) {
  const type = str(fd, "type") === "DEDUCTION" ? ("DEDUCTION" as const) : ("EARNING" as const);
  const name = reqStr(fd, "name", "Name");
  if (name.length > 60) throw new UserError("Please keep the name under 60 characters.");
  return { type, name, taxable: type === "EARNING" ? bool(fd, "taxable") : false, note: optStr(fd, "note") };
}

export async function saveAdjustment(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const { month, year } = readPeriod(fd);
    const base = readAdjustment(fd);
    const amount = round2(numOf(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Amount must be greater than zero.");
    const employeeId = reqStr(fd, "employeeId", "Employee");
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId } });
    if (!emp) throw new UserError("Employee not found.");
    const draft = await assertPeriodOpen(s.companyId, month, year);

    const id = str(fd, "id");
    if (id) {
      const existing = await db.payrollAdjustment.findFirst({ where: { id, companyId: s.companyId }, include: { payslip: { select: { run: { select: { status: true } } } } } });
      if (!existing) throw new UserError("Adjustment not found.");
      if (existing.payslip && existing.payslip.run.status !== "DRAFT") throw new UserError("This adjustment is part of an approved payroll and can no longer be changed.");
      await db.payrollAdjustment.update({ where: { id }, data: { ...base, amount, employeeId, month, year, payslipId: existing.month === month && existing.year === year && existing.employeeId === employeeId ? existing.payslipId : null } });
    } else {
      await db.payrollAdjustment.create({ data: { ...base, amount, companyId: s.companyId, employeeId, month, year, createdByName: s.name } });
    }
    await audit(s, id ? "UPDATE" : "CREATE", "PayrollAdjustment", id || null, `${id ? "Updated" : "Added"} ${base.type.toLowerCase()} "${base.name}" of ${money(amount, s.company.currency)} for ${fullName(emp)} (${monthName(month)} ${year})`);
    revalidatePath("/payroll");
    return draft ? "Saved. Recalculate the draft payroll to apply it." : "Adjustment saved";
  });
}

export async function deleteAdjustment(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const existing = await db.payrollAdjustment.findFirst({ where: { id, companyId: s.companyId }, include: { payslip: { select: { run: { select: { status: true } } } }, employee: { select: { firstName: true, lastName: true } } } });
    if (!existing) throw new UserError("Adjustment not found.");
    if (existing.payslip && existing.payslip.run.status !== "DRAFT") throw new UserError("This adjustment is part of an approved payroll and cannot be deleted.");
    await db.payrollAdjustment.delete({ where: { id } });
    await audit(s, "DELETE", "PayrollAdjustment", id, `Deleted ${existing.type.toLowerCase()} "${existing.name}" for ${fullName(existing.employee)} (${monthName(existing.month)} ${existing.year})`);
    revalidatePath("/payroll");
    return existing.payslip ? "Deleted. Recalculate the draft payroll to apply it." : "Adjustment deleted";
  });
}

export async function bulkAdjustment(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const { month, year } = readPeriod(fd);
    const base = readAdjustment(fd);
    const mode = str(fd, "mode") === "PERCENT" ? "PERCENT" : "FIXED";
    const value = numOf(fd, "value");
    if (!(value > 0)) throw new UserError(mode === "PERCENT" ? "Percentage must be greater than zero." : "Amount must be greater than zero.");
    if (mode === "PERCENT" && value > 1000) throw new UserError("Percentage of basic looks too high.");
    const draft = await assertPeriodOpen(s.companyId, month, year);

    const scope = str(fd, "departmentId");
    let deptName = "all employees";
    if (scope) {
      const dept = await db.department.findFirst({ where: { id: scope, companyId: s.companyId } });
      if (!dept) throw new UserError("Department not found.");
      deptName = `the ${dept.name} department`;
    }
    const { start, end } = monthRange(year, month);
    const employees = await db.employee.findMany({
      where: { companyId: s.companyId, ...(scope ? { departmentId: scope } : {}), joinDate: { lte: end }, OR: [{ exitDate: null }, { exitDate: { gte: start } }] },
      select: { id: true },
    });
    if (employees.length === 0) throw new UserError("No employees match this selection for the chosen month.");

    let rows: { employeeId: string; amount: number }[];
    let skipped = 0;
    if (mode === "PERCENT") {
      const structures = await db.salaryStructure.findMany({
        where: { employeeId: { in: employees.map((e) => e.id) }, effectiveFrom: { lte: end } },
        orderBy: [{ effectiveFrom: "desc" }, { createdAt: "desc" }], select: { employeeId: true, basic: true },
      });
      const basicOf = new Map<string, number>();
      for (const st of structures) if (!basicOf.has(st.employeeId)) basicOf.set(st.employeeId, st.basic);
      rows = employees.filter((e) => basicOf.has(e.id)).map((e) => ({ employeeId: e.id, amount: round2((basicOf.get(e.id)! * value) / 100) })).filter((r) => r.amount > 0);
      skipped = employees.length - rows.length;
      if (rows.length === 0) throw new UserError("None of the selected employees has a salary structure, so a percentage of basic cannot be calculated.");
    } else rows = employees.map((e) => ({ employeeId: e.id, amount: round2(value) }));

    await db.payrollAdjustment.createMany({ data: rows.map((r) => ({ ...base, ...r, companyId: s.companyId, month, year, createdByName: s.name })) });
    await audit(s, "CREATE", "PayrollAdjustment", null, `Bulk ${base.type.toLowerCase()} "${base.name}" (${mode === "PERCENT" ? `${value}% of basic` : money(value, s.company.currency)}) added for ${rows.length} employees in ${deptName} (${monthName(month)} ${year})`);
    revalidatePath("/payroll");
    return `Added for ${rows.length} employee${rows.length === 1 ? "" : "s"}${skipped ? ` (${skipped} without a salary structure skipped)` : ""}.${draft ? " Recalculate the draft payroll to apply it." : ""}`;
  });
}

// ───────────── Editing a payroll run ─────────────

/** "Edit" on an approved run: reopen it as a draft and go to the run in edit mode. */
export async function editApprovedRun(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    if (run.status === "PAID") throw new UserError("A paid payroll is locked and cannot be edited. Use an adjustment in a later month instead.");
    if (run.status === "APPROVED") {
      await db.payrollRun.updateMany({ where: { id, companyId: s.companyId, status: "APPROVED" }, data: { status: "DRAFT", approvedByName: null, approvedAt: null } });
      await audit(s, "UPDATE", "PayrollRun", id, `Reopened payroll for ${period(run)} to edit it`);
      revalidatePath("/payroll");
    }
    redirect(`/payroll/runs/${id}?edit=1`);
  });
}

/** Adds a one-off earning / deduction to one employee in a draft run and recalculates the run straight away. */
export async function addRunAdjustment(runId: string, employeeId: string, _: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, runId);
    if (run.status !== "DRAFT") throw new UserError("Only a draft payroll can be edited. Reopen it as a draft first.");
    const emp = await db.employee.findFirst({ where: { id: employeeId, companyId: s.companyId } });
    if (!emp) throw new UserError("Employee not found.");
    const base = readAdjustment(fd);
    const amount = round2(numOf(fd, "amount"));
    if (!(amount > 0)) throw new UserError("Amount must be greater than zero.");
    await db.payrollAdjustment.create({ data: { ...base, amount, companyId: s.companyId, employeeId, month: run.month, year: run.year, createdByName: s.name } });
    await generatePayroll(s.companyId, run.year, run.month, s.name);
    await audit(s, "UPDATE", "PayrollRun", runId, `Edited payroll for ${period(run)}: ${base.type === "EARNING" ? "added" : "deducted"} ${money(amount, s.company.currency)} "${base.name}" for ${fullName(emp)}`);
    revalidatePath("/payroll");
    revalidatePath(`/payroll/runs/${runId}`);
    return `${base.name} applied to ${fullName(emp)} and payroll recalculated`;
  });
}

/** Removes a one-off line from a draft run and recalculates. */
export async function removeRunAdjustment(runId: string, adjustmentId: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, runId);
    if (run.status !== "DRAFT") throw new UserError("Only a draft payroll can be edited. Reopen it as a draft first.");
    const adj = await db.payrollAdjustment.findFirst({ where: { id: adjustmentId, companyId: s.companyId, month: run.month, year: run.year }, include: { employee: { select: { firstName: true, lastName: true } } } });
    if (!adj) throw new UserError("Adjustment not found.");
    await db.payrollAdjustment.delete({ where: { id: adj.id } });
    await generatePayroll(s.companyId, run.year, run.month, s.name);
    await audit(s, "UPDATE", "PayrollRun", runId, `Edited payroll for ${period(run)}: removed "${adj.name}" for ${fullName(adj.employee)}`);
    revalidatePath("/payroll");
    revalidatePath(`/payroll/runs/${runId}`);
    return "Removed and payroll recalculated";
  });
}

/** Send the payslip e-mails of a paid payroll again (for example after fixing e-mail addresses). */
export async function resendPayslipEmails(id: string): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const run = await ownRun(s.companyId, id);
    if (run.status !== "PAID") throw new UserError("Payslips are e-mailed once the payroll is marked as paid.");
    const count = await db.payslip.count({ where: { runId: id, employee: { user: { isActive: true } } } });
    after(() => emailPayslips(id, { force: true }).catch((e) => console.error("[payroll] payslip e-mails", e)));
    await audit(s, "UPDATE", "PayrollRun", id, `Sent payslip e-mails again for ${period(run)}`);
    return `Payslip e-mails are being sent to ${count} employee${count === 1 ? "" : "s"}`;
  });
}

/**
 * Bulk salary increment. Without "apply" it only returns a preview (how many people, payroll before and after).
 * Percent mode raises the basic salary and, when chosen, the recurring allowances by the same percent;
 * fixed mode adds an amount to the basic salary. Deduction components are never changed.
 */
export async function bulkIncrement(_: ActionResult | null, fd: FormData): Promise<ActionResult> {
  return act(async () => {
    const s = await assertAdmin();
    const mode = str(fd, "mode") === "FIXED" ? "FIXED" : "PERCENT";
    const value = numOf(fd, "value");
    if (!(value > 0)) throw new UserError(mode === "PERCENT" ? "Enter the percent to increase by." : "Enter the amount to increase by.");
    if (mode === "PERCENT" && value > 200) throw new UserError("An increase above 200% looks like a mistake. Use Revise salary for individual changes that large.");
    const allowances = mode === "PERCENT" && bool(fd, "allowances");
    const roundTo = [1, 10, 100, 500, 1000].includes(Number(str(fd, "roundTo"))) ? Number(str(fd, "roundTo")) : 1;
    const effectiveFrom = parseDate(fd.get("effectiveFrom"));
    if (!effectiveFrom) throw new UserError("Effective-from date is required.");
    const note = optStr(fd, "note")?.slice(0, 120) ?? (mode === "PERCENT" ? `Increment of ${value}%` : "Salary increment");
    const scope = str(fd, "departmentId");
    let deptName = "all employees";
    if (scope) {
      const dept = await db.department.findFirst({ where: { id: scope, companyId: s.companyId } });
      if (!dept) throw new UserError("Department not found.");
      deptName = `the ${dept.name} department`;
    }
    const employees = await db.employee.findMany({
      where: { companyId: s.companyId, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] }, ...(scope ? { departmentId: scope } : {}) },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      select: { id: true, firstName: true, lastName: true, joinDate: true, salaryStructures: { where: { isCurrent: true }, orderBy: { effectiveFrom: "desc" }, take: 1, include: { lines: { include: { component: { select: { type: true } } } } } } },
    });
    if (employees.length === 0) throw new UserError("No active employees match this selection.");
    const cur = s.company.currency;
    const plan: { id: string; name: string; from: number; to: number; basic: number; lines: { componentId: string; amount: number }[] }[] = [];
    for (const e of employees) {
      const st = e.salaryStructures[0];
      // Skipped: no salary yet, joining after the effective date, or a salary change already dated on/after it.
      if (!st || e.joinDate > effectiveFrom || st.effectiveFrom >= effectiveFrom) continue;
      const factor = 1 + value / 100;
      const raw = mode === "PERCENT" ? st.basic * factor : st.basic + value;
      const basic = round2(Math.round(raw / roundTo) * roundTo);
      const lines = st.lines.map((l) => ({ componentId: l.componentId, amount: allowances && l.component.type === "EARNING" ? round2(l.amount * factor) : l.amount, earning: l.component.type === "EARNING" }));
      const to = round2(basic + lines.filter((l) => l.earning).reduce((a, l) => a + l.amount, 0));
      if (to <= st.gross) continue;
      plan.push({ id: e.id, name: fullName(e), from: st.gross, to, basic, lines: lines.map(({ componentId, amount }) => ({ componentId, amount })) });
    }
    if (plan.length === 0) throw new UserError("Nobody in this selection can get this increment: they have no salary set, joined after the effective date, or already have a salary change dated on or after it.");
    const before = round2(plan.reduce((a, p) => a + p.from, 0)), after = round2(plan.reduce((a, p) => a + p.to, 0));
    if (!bool(fd, "apply")) {
      return { data: { count: plan.length, skipped: employees.length - plan.length, before: money(before, cur), after: money(after, cur), increase: money(round2(after - before), cur), sample: plan.slice(0, 5).map((p) => ({ name: p.name, from: money(p.from, cur), to: money(p.to, cur) })) } };
    }
    for (const p of plan) {
      await setSalaryStructure(p.id, p.basic, p.lines, effectiveFrom, note);
      await db.jobHistory.create({ data: { employeeId: p.id, type: "SALARY_REVISION", effectiveDate: effectiveFrom, fromValue: money(p.from, cur), toValue: money(p.to, cur), note, createdByName: s.name } });
    }
    await notifyEmployees(plan.map((p) => p.id), { title: "Your salary has been revised", body: `Your new salary is effective ${fmtDate(effectiveFrom)}. Open Payroll to see the details.`, link: "/payroll", type: "SUCCESS" });
    await audit(s, "UPDATE", "SalaryStructure", null, `Bulk increment (${mode === "PERCENT" ? `${value}%${allowances ? " on basic and allowances" : " on basic"}` : `${money(value, cur)} on basic`}) for ${plan.length} employees in ${deptName}, effective ${fmtDate(effectiveFrom)}: monthly gross ${money(before, cur)} to ${money(after, cur)}`);
    revalidatePath("/payroll");
    return `Salary increased for ${plan.length} employee${plan.length === 1 ? "" : "s"}`;
  });
}
