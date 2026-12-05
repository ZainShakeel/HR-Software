import { Inbox } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { Badge, Button, Checkbox, EmptyState, Field, FormGrid, Input, PageHeader, Section, Select, Table, TBody, TD, TH, THead, TR } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { addStarterTypes, deleteRequestType, saveRequestType } from "@/app/(app)/requests/actions";

export const metadata = { title: "Request types" };

type T = { id: string; name: string; description: string | null; approver: string; askDates: boolean; askAmount: boolean; extraLabel: string | null; isActive: boolean; perMonth: number | null };

function TypeForm({ t }: { t?: T }) {
  return (
    <ActionForm action={saveRequestType} submitLabel={t ? "Save" : "Add request type"} resetOnSuccess={!t}>
      {t && <input type="hidden" name="id" value={t.id} />}
      <Field label="Name" required hint="What employees see, e.g. Parking sticker"><Input name="name" required maxLength={60} defaultValue={t?.name} /></Field>
      <Field label="Short description" hint="One line that explains when to use it"><Input name="description" maxLength={200} defaultValue={t?.description ?? ""} /></Field>
      <Field label="Who decides" required>
        <Select name="approver" defaultValue={t?.approver ?? "MANAGER"}><option value="MANAGER">The employee's manager (HR if there is no manager)</option><option value="HR">HR / company admins</option><option value="BOTH">Manager first, then HR gives the final approval</option></Select>
      </Field>
      <FormGrid>
        <Checkbox name="askDates" label="Ask for dates (from / to)" defaultChecked={t?.askDates} />
        <Checkbox name="askAmount" label="Ask for an amount" defaultChecked={t?.askAmount} />
      </FormGrid>
      <Field label="Extra question" hint="Optional. The label of one more box on the form, e.g. Delivery address"><Input name="extraLabel" maxLength={60} defaultValue={t?.extraLabel ?? ""} /></Field>
      <Field label="Limit per employee per month" hint="How many of these one person may request in a month. Empty = no limit. One employee can be given a different number on their profile."><Input type="number" name="perMonth" min={0} max={99} step={1} defaultValue={t?.perMonth ?? ""} placeholder="No limit" /></Field>
      {t && <Checkbox name="isActive" label="Active (employees can choose it)" defaultChecked={t.isActive} />}
    </ActionForm>
  );
}

/** Settings -> Request types: the company decides which requests its people can make and who approves them. */
export default async function RequestTypesPage() {
  const s = await requireAdmin();
  const types = await db.requestType.findMany({ where: { companyId: s.companyId }, orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { requests: true } } } });
  return (
    <>
      <PageHeader title="Request types" description="Decide what your people can ask for and who approves it. They make these requests from the Requests page."
        actions={<>
          <ActionButton action={addStarterTypes} variant="outline" size="md" confirm="Add the suggested request types (salary certificate, ID card, equipment and others)? You can edit or remove them afterwards.">Add suggested types</ActionButton>
          <Modal trigger={<Button>Add request type</Button>} title="Add a request type"><TypeForm /></Modal>
        </>} />
      <Section padded={false}>
        {types.length === 0 ? <EmptyState icon={<Inbox />} title="No request types yet" description="Add your own, or press Add suggested types to start with the common ones. Leave, work from home, expenses and loans already have their own pages." /> : (
          <Table>
            <THead><TR><TH>Request</TH><TH>Decided by</TH><TH>Form asks for</TH><TH>Monthly limit</TH><TH className="text-right">Requests so far</TH><TH>Status</TH><TH /></TR></THead>
            <TBody>
              {types.map((t) => (
                <TR key={t.id}>
                  <TD><div className="font-medium text-ink">{t.name}</div>{t.description && <div className="max-w-md text-xs text-muted">{t.description}</div>}</TD>
                  <TD className="whitespace-nowrap">{t.approver === "HR" ? "HR" : t.approver === "BOTH" ? "Manager, then HR" : "Manager"}</TD>
                  <TD className="text-muted">{["Details", t.askDates ? "dates" : null, t.askAmount ? "amount" : null, t.extraLabel].filter(Boolean).join(", ")}</TD>
                  <TD className="whitespace-nowrap">{t.perMonth == null ? <span className="text-muted">No limit</span> : `${t.perMonth} per person`}</TD>
                  <TD className="text-right tabular-nums">{t._count.requests}</TD>
                  <TD>{t.isActive ? <Badge tone="green">Active</Badge> : <Badge>Off</Badge>}</TD>
                  <TD>
                    <div className="flex justify-end gap-2">
                      <Modal trigger={<Button variant="outline" size="sm">Edit</Button>} title={`Edit ${t.name}`}><TypeForm t={t} /></Modal>
                      <ActionButton action={deleteRequestType.bind(null, t.id)} variant="ghost" confirm={t._count.requests > 0 ? `"${t.name}" already has requests, so it will be switched off instead of deleted. Continue?` : `Delete "${t.name}"?`} className="text-red-600 hover:bg-red-50 hover:text-red-700">Delete</ActionButton>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Section>
    </>
  );
}
