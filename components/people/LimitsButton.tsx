import { db } from "@/lib/db";
import { Button, Field, FormGrid, Input } from "@/components/ui";
import { ActionForm, Modal } from "@/components/ui/client";
import { LIMIT_PUNCH, LIMIT_WFH, typeLimitKey } from "@/lib/limits";
import { saveEmployeeLimits } from "@/app/(app)/people/limit-actions";

const show = (n: number | null | undefined) => (n == null ? "no limit" : `${n} a month`);

/** Profile -> "Request limits": give one employee different monthly limits from the rest of the company (admins). */
export async function LimitsButton({ companyId, employeeId, name }: { companyId: string; employeeId: string; name: string }) {
  const [settings, types, own] = await Promise.all([
    db.companySettings.findUnique({ where: { companyId: companyId }, select: { wfhDaysPerMonth: true, punchRequestsPerMonth: true } }),
    db.requestType.findMany({ where: { companyId: companyId, isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, perMonth: true } }),
    db.employeeLimit.findMany({ where: { employeeId, companyId: companyId } }),
  ]);
  const mine = new Map(own.map((l) => [l.key, l.perMonth]));
  const rows = [
    { key: LIMIT_WFH, label: "Work-from-home days", company: settings?.wfhDaysPerMonth },
    { key: LIMIT_PUNCH, label: "Missed punch / correction requests", company: settings?.punchRequestsPerMonth },
    ...types.map((t) => ({ key: typeLimitKey(t.id), label: `${t.name} requests`, company: t.perMonth })),
  ];
  return (
    <Modal title={`Request limits: ${name}`} description="Monthly limits for this person only. Leave a box empty to follow the company's limit; enter 0 to block that request." size="lg"
      trigger={<Button variant="outline" size="sm">Request limits{own.length > 0 ? ` (${own.length})` : ""}</Button>}>
      <ActionForm action={saveEmployeeLimits.bind(null, employeeId)} submitLabel="Save limits" resetOnSuccess={false}>
        <FormGrid>
          {rows.map((r) => (
            <Field key={r.key} label={r.label} hint={`Company: ${show(r.company)}`}>
              <Input type="number" name={`limit|${r.key}`} min={0} max={99} step={1} defaultValue={mine.get(r.key) ?? ""} placeholder="Company limit" />
            </Field>
          ))}
        </FormGrid>
      </ActionForm>
    </Modal>
  );
}
