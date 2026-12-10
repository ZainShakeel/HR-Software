import { GraduationCap, Paperclip, Plus, Trash2 } from "lucide-react";
import type { TrainingRecord } from "@prisma/client";
import { Badge, Button, EmptyState, Field, FormGrid, Input, Select, Table, TBody, TD, TH, THead, TR, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { diffDays, fmtDate, ymd } from "@/lib/dates";
import { addTraining, deleteTraining } from "@/app/(app)/training/actions";

/** Status of a record against today: certifications can be valid, expiring soon (60 days) or expired. */
export function expiryOf(r: Pick<TrainingRecord, "kind" | "expiresOn">, now: Date): { tone: "green" | "amber" | "red" | "gray"; label: string } {
  if (!r.expiresOn) return { tone: "gray", label: r.kind === "CERTIFICATION" ? "No expiry" : "Completed" };
  const left = diffDays(r.expiresOn, now);
  if (left < 0) return { tone: "red", label: `Expired ${-left} day${left === -1 ? "" : "s"} ago` };
  if (left <= 60) return { tone: "amber", label: left === 0 ? "Expires today" : `Expires in ${left} day${left === 1 ? "" : "s"}` };
  return { tone: "green", label: "Valid" };
}

/** "Add training / certification" dialog. Admins pass `employees` to pick who it is for. */
export function AddTraining({ today, employees, label = "Add record" }: { today: Date; employees?: { id: string; name: string }[]; label?: string }) {
  return (
    <Modal trigger={<Button size="sm"><Plus className="h-4 w-4" />{label}</Button>} title="Add training or certification" description="Courses completed and certificates earned. Certificates with an expiry date remind you before they lapse.">
      <ActionForm action={addTraining} submitLabel="Save">
        {employees && <Field label="Employee" required><Select name="employeeId" required defaultValue=""><option value="" disabled>Choose an employee</option>{employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</Select></Field>}
        <FormGrid>
          <Field label="Type" required><Select name="kind" defaultValue="TRAINING"><option value="TRAINING">Training or course</option><option value="CERTIFICATION">Certification</option></Select></Field>
          <Field label="Title" required><Input name="title" required maxLength={120} placeholder="e.g. First aid, PMP, Fire safety" /></Field>
          <Field label="Provider"><Input name="provider" maxLength={120} placeholder="Institute or company" /></Field>
          <Field label="Hours"><Input name="hours" type="number" min={0.5} step={0.5} /></Field>
          <Field label="Completed on" required><Input name="completedOn" type="date" required max={ymd(today)} defaultValue={ymd(today)} /></Field>
          <Field label="Expires on" hint="Certifications only. Leave empty if it never expires."><Input name="expiresOn" type="date" /></Field>
        </FormGrid>
        <Field label="Certificate" hint="Optional. A photo or PDF, up to 5 MB"><Input type="file" name="file" accept="image/png,image/jpeg,image/webp,application/pdf" /></Field>
        <Field label="Note"><Textarea name="note" rows={2} maxLength={500} /></Field>
      </ActionForm>
    </Modal>
  );
}

export type TrainingRow = TrainingRecord & { employee?: { id: string; firstName: string; lastName: string; code: string } };

/** Table of records. `showEmployee` adds a column for company-wide lists. */
export function TrainingTable({ rows, now, showEmployee, canDelete }: { rows: TrainingRow[]; now: Date; showEmployee?: boolean; canDelete: (r: TrainingRow) => boolean }) {
  if (rows.length === 0) return <EmptyState icon={<GraduationCap />} title="No training records yet" description="Courses and certifications appear here once they are added." />;
  return (
    <Table>
      <THead><TR>{showEmployee && <TH>Employee</TH>}<TH>Title</TH><TH>Type</TH><TH>Completed</TH><TH>Expires</TH><TH>Status</TH><TH /></TR></THead>
      <TBody>
        {rows.map((r) => {
          const st = expiryOf(r, now);
          return (
            <TR key={r.id}>
              {showEmployee && <TD className="whitespace-nowrap font-medium text-ink">{r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : ""}<div className="text-xs font-normal text-muted">{r.employee?.code}</div></TD>}
              <TD><div className="font-medium text-ink">{r.title}</div><div className="text-xs text-muted">{[r.provider, r.hours ? `${r.hours} h` : null].filter(Boolean).join(" · ")}</div></TD>
              <TD>{r.kind === "CERTIFICATION" ? <Badge tone="purple">Certification</Badge> : <Badge tone="blue">Training</Badge>}</TD>
              <TD className="whitespace-nowrap text-muted">{fmtDate(r.completedOn)}</TD>
              <TD className="whitespace-nowrap text-muted">{r.expiresOn ? fmtDate(r.expiresOn) : "No expiry"}</TD>
              <TD><Badge tone={st.tone}>{st.label}</Badge></TD>
              <TD>
                <div className="flex justify-end gap-1">
                  {r.fileId && <a href={`/api/files/${r.fileId}`} target="_blank" rel="noreferrer" title="Open certificate" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-brand-700"><Paperclip className="h-4 w-4" /><span className="sr-only">Open certificate</span></a>}
                  {canDelete(r) && <ActionButton action={deleteTraining.bind(null, r.id)} variant="ghost" confirm={`Remove "${r.title}"?`} className="text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /><span className="sr-only">Remove</span></ActionButton>}
                </div>
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}
