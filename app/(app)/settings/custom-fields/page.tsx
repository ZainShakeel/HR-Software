import { ListPlus, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/permissions";
import { Badge, Button, EmptyState, Field, Input, PageHeader, Section, Select, Table, TBody, TD, TH, THead, TR, Textarea } from "@/components/ui";
import { ActionButton, ActionForm, Modal } from "@/components/ui/client";
import { addCustomField, deleteCustomField } from "./actions";

export const metadata = { title: "Custom fields" };

export default async function CustomFieldsPage() {
  const s = await requireAdmin();
  const fields = await db.customField.findMany({ where: { companyId: s.companyId }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Custom fields" description="Extra details you keep on every employee, such as blood group or T-shirt size. They appear on the Overview tab of each profile." actions={
        <Modal trigger={<Button size="sm"><ListPlus className="h-4 w-4" />Add field</Button>} title="Add a custom field">
          <ActionForm action={addCustomField} submitLabel="Add">
            <Field label="Label" required><Input name="label" required maxLength={60} placeholder="e.g. Blood group" /></Field>
            <Field label="Type"><Select name="type" defaultValue="TEXT"><option value="TEXT">Text</option><option value="NUMBER">Number</option><option value="DATE">Date</option><option value="SELECT">Choice list</option></Select></Field>
            <Field label="Choices" hint="Only for a choice list. Separate with commas."><Textarea name="options" rows={2} placeholder="A+, A-, B+, B-, O+, O-" /></Field>
          </ActionForm>
        </Modal>} />
      <Section padded={false}>
        {fields.length === 0 ? <EmptyState icon={<ListPlus />} title="No custom fields yet" description="Add the details your company wants on each employee record." /> : (
          <Table><THead><TR><TH>Label</TH><TH>Type</TH><TH>Choices</TH><TH /></TR></THead><TBody>
            {fields.map((f) => <TR key={f.id}><TD className="font-medium text-ink">{f.label}</TD><TD><Badge tone="blue">{f.type === "SELECT" ? "Choice list" : f.type[0] + f.type.slice(1).toLowerCase()}</Badge></TD><TD className="text-muted">{f.options.join(", ") || "-"}</TD>
              <TD><div className="flex justify-end"><ActionButton action={deleteCustomField.bind(null, f.id)} variant="ghost" confirm={`Remove "${f.label}" from all profiles?`} className="text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /><span className="sr-only">Remove</span></ActionButton></div></TD></TR>)}
          </TBody></Table>
        )}
      </Section>
    </>
  );
}
