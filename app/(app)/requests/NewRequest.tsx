"use client";
/** "New request" dialog: the questions change with the request type the company set up. */
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Field, FormGrid, Input, Select, Textarea } from "@/components/ui";
import { ActionForm, Modal } from "@/components/ui/client";
import { submitRequest } from "./actions";

export interface TypeOption { id: string; name: string; description: string | null; approver: string; askDates: boolean; askAmount: boolean; extraLabel: string | null }

export function NewRequest({ types, currency, today, preselect }: { types: TypeOption[]; currency: string; today: string; preselect?: string }) {
  const [typeId, setTypeId] = useState(preselect && types.some((t) => t.id === preselect) ? preselect : types[0]?.id ?? "");
  const t = types.find((x) => x.id === typeId);
  return (
    <Modal trigger={<Button><Plus className="h-4 w-4" />New request</Button>} title="New request" description="Choose what you need. The right person is notified straight away.">
      <ActionForm action={submitRequest} submitLabel="Send request">
        <Field label="What do you need?" required>
          <Select name="typeId" value={typeId} onChange={(e) => setTypeId(e.target.value)} required>{types.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>
        </Field>
        {t?.description && <p className="-mt-1 text-[13px] text-muted">{t.description} Decided by {t.approver === "HR" ? "HR" : t.approver === "BOTH" ? "your manager, then HR" : "your manager"}.</p>}
        {t?.askDates && (
          <FormGrid>
            <Field label="From date" required><Input type="date" name="startDate" required defaultValue={today} /></Field>
            <Field label="To date" hint="Leave empty for a single day"><Input type="date" name="endDate" /></Field>
          </FormGrid>
        )}
        {t?.askAmount && <Field label={`Amount (${currency})`} required><Input type="number" name="amount" min={0.01} step="0.01" required /></Field>}
        {t?.extraLabel && <Field label={t.extraLabel}><Input name="extra" maxLength={300} /></Field>}
        <Field label="Details" required hint="Explain what you need and why"><Textarea name="details" rows={3} required maxLength={2000} /></Field>
        <Field label="Attachment" hint="Optional. A photo or PDF, up to 5 MB"><Input type="file" name="file" accept="image/png,image/jpeg,image/webp,application/pdf" /></Field>
      </ActionForm>
    </Modal>
  );
}
