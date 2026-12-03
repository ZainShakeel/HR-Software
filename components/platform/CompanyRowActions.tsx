import { Field, FormGrid, Input, Select } from "@/components/ui";
import { ActionForm, Modal } from "@/components/ui/client";
import { WorkspaceAddressField } from "@/components/auth/WorkspaceAddressField";
import { updateCompany } from "@/app/platform/actions";

export interface RowCompany {
  id: string; name: string; slug: string; status: string; planId: string | null;
  email: string | null; phone: string | null; city: string | null; country: string | null; industry: string | null; size: string | null;
}

/** The "Edit company" dialog (name, workspace address, plan, contact details). */
export function EditCompanyModal({ company, plans, trigger }: { company: RowCompany; plans: { id: string; name: string; isActive: boolean }[]; trigger: React.ReactNode }) {
  return (
    <Modal trigger={trigger} title={`Edit ${company.name}`} description="Changes apply immediately. Changing the workspace address stops the old address from working." size="lg">
      <ActionForm action={updateCompany.bind(null, company.id)} submitLabel="Save changes" resetOnSuccess={false}>
        <Field label="Company name" required><Input name="name" defaultValue={company.name} required /></Field>
        <FormGrid>
          <WorkspaceAddressField defaultValue={company.slug} required hint="Letters, numbers and hyphens, at least 3 characters." />
          <Field label="Plan">
            <Select name="planId" defaultValue={company.planId ?? ""}>
              {!company.planId && <option value="">No plan</option>}
              {plans.map((p) => <option key={p.id} value={p.id}>{p.name}{p.isActive ? "" : " (inactive)"}</option>)}
            </Select>
          </Field>
          <Field label="Company e-mail"><Input name="email" type="email" defaultValue={company.email ?? ""} /></Field>
          <Field label="Phone"><Input name="phone" type="tel" defaultValue={company.phone ?? ""} /></Field>
          <Field label="City"><Input name="city" defaultValue={company.city ?? ""} /></Field>
          <Field label="Country"><Input name="country" defaultValue={company.country ?? ""} /></Field>
          <Field label="Industry"><Input name="industry" defaultValue={company.industry ?? ""} /></Field>
          <Field label="Company size"><Input name="size" defaultValue={company.size ?? ""} /></Field>
        </FormGrid>
      </ActionForm>
    </Modal>
  );
}
