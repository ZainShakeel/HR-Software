import { CalendarClock } from "lucide-react";
import { db } from "@/lib/db";
import type { Session } from "@/lib/session";
import { addDays, fmtDate, today, ymd } from "@/lib/dates";
import { fullName } from "@/lib/format";
import { Badge, Field, FormGrid, Input, Section, Select } from "@/components/ui";
import { ActionButton, ActionForm } from "@/components/ui/client";
import { addDelegation, removeDelegation } from "@/app/delegation-actions";

/** Account page: hand my team's approvals to a colleague while I am away, and see who is covering for whom. */
export async function Delegation({ s }: { s: Session }) {
  if (!s.employeeId) return null;
  const day = today(s.company.timezone);
  const [colleagues, mine, covering] = await Promise.all([
    db.employee.findMany({ where: { companyId: s.companyId, id: { not: s.employeeId }, status: { in: ["PROBATION", "ACTIVE", "NOTICE_PERIOD"] }, userId: { not: null } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], select: { id: true, firstName: true, lastName: true, code: true } }),
    db.approvalDelegate.findMany({ where: { companyId: s.companyId, fromEmployeeId: s.employeeId, endDate: { gte: day } }, orderBy: { startDate: "asc" }, include: { toEmployee: { select: { firstName: true, lastName: true } } } }),
    db.approvalDelegate.findMany({ where: { companyId: s.companyId, toEmployeeId: s.employeeId, endDate: { gte: day } }, orderBy: { startDate: "asc" }, include: { fromEmployee: { select: { firstName: true, lastName: true } } } }),
  ]);
  return (
    <Section title="While I am away" description="Going on leave or travelling? Choose a colleague who can approve your team's leave and requests for those days." className="mt-6">
      {covering.length > 0 && (
        <div className="mb-4 rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-[13.5px] text-brand-900">
          You are covering for {covering.map((c) => `${fullName(c.fromEmployee)} (${fmtDate(c.startDate)} to ${fmtDate(c.endDate)})`).join(", ")}.
        </div>
      )}
      {mine.length > 0 && (
        <ul className="mb-4 divide-y divide-line rounded-lg border border-line">
          {mine.map((d) => {
            const active = d.startDate <= day;
            return (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                <span><span className="font-medium text-ink">{fullName(d.toEmployee)}</span> <span className="text-muted">covers {fmtDate(d.startDate)} to {fmtDate(d.endDate)}</span> {active ? <Badge tone="green" className="ml-1">Active now</Badge> : <Badge tone="blue" className="ml-1">Upcoming</Badge>}</span>
                <ActionButton action={removeDelegation.bind(null, d.id)} variant="ghost" confirm="Cancel this arrangement? Your team's requests come back to you.">Cancel</ActionButton>
              </li>
            );
          })}
        </ul>
      )}
      <ActionForm action={addDelegation} submitLabel="Hand over approvals">
        <Field label="Colleague who will approve" required>
          <Select name="toEmployeeId" required defaultValue=""><option value="" disabled>Choose a colleague</option>{colleagues.map((c) => <option key={c.id} value={c.id}>{fullName(c)} ({c.code})</option>)}</Select>
        </Field>
        <FormGrid>
          <Field label="From" required><Input type="date" name="startDate" required defaultValue={ymd(day)} min={ymd(day)} /></Field>
          <Field label="To" required hint="At most 60 days"><Input type="date" name="endDate" required defaultValue={ymd(addDays(day, 7))} min={ymd(day)} /></Field>
        </FormGrid>
        <p className="flex items-start gap-2 text-[12.5px] text-muted"><CalendarClock className="mt-0.5 h-4 w-4 shrink-0" />The colleague is told, sees your team's requests in their approvals, and can never approve their own. HR can still approve anything.</p>
      </ActionForm>
    </Section>
  );
}
