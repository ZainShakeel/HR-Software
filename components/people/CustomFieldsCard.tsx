import { db } from "@/lib/db";
import { Field, Input, Section, Select } from "@/components/ui";
import { ActionForm } from "@/components/ui/client";
import { fmtDate, parseDate } from "@/lib/dates";
import { saveCustomValues } from "@/app/(app)/settings/custom-fields/actions";

/** Company-defined fields on the profile Overview. Admins edit; everyone who can see the profile reads. */
export async function CustomFieldsCard({ employeeId, companyId, admin }: { employeeId: string; companyId: string; admin: boolean }) {
  const [fields, emp] = await Promise.all([
    db.customField.findMany({ where: { companyId }, orderBy: { sortOrder: "asc" } }),
    db.employee.findFirst({ where: { id: employeeId, companyId }, select: { customValues: true } }),
  ]);
  if (fields.length === 0) return null;
  const vals = (emp?.customValues ?? {}) as Record<string, string>;
  if (!admin) {
    const filled = fields.filter((f) => vals[f.id]);
    if (filled.length === 0) return null;
    return (
      <Section title="Additional details" className="mt-5">
        <dl className="grid gap-4 sm:grid-cols-2">{filled.map((f) => <div key={f.id}><dt className="text-xs text-muted">{f.label}</dt><dd className="text-sm text-ink">{f.type === "DATE" ? fmtDate(parseDate(vals[f.id])) : vals[f.id]}</dd></div>)}</dl>
      </Section>
    );
  }
  return (
    <Section title="Additional details" description="Fields set up under Settings, Custom fields" className="mt-5">
      <ActionForm action={saveCustomValues.bind(null, employeeId)} submitLabel="Save details">
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <Field key={f.id} label={f.label}>
              {f.type === "SELECT" ? <Select name={`f_${f.id}`} defaultValue={vals[f.id] ?? ""}><option value="">Not set</option>{f.options.map((o) => <option key={o}>{o}</option>)}</Select>
                : <Input name={`f_${f.id}`} type={f.type === "NUMBER" ? "number" : f.type === "DATE" ? "date" : "text"} step="any" maxLength={200} defaultValue={vals[f.id] ?? ""} />}
            </Field>
          ))}
        </div>
      </ActionForm>
    </Section>
  );
}
