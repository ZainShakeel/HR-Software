import { Sparkles } from "lucide-react";
import { Button, Field, Select, Textarea } from "@/components/ui";
import { ActionForm, Modal } from "@/components/ui/client";
import { giveKudos } from "@/app/(app)/recognition/actions";
import { KUDOS_VALUES } from "./values";

export function GiveKudos({ people, label = "Give recognition" }: { people: { id: string; name: string }[]; label?: string }) {
  return (
    <Modal trigger={<Button size="sm"><Sparkles className="h-4 w-4" />{label}</Button>} title="Recognise a colleague" description="Everyone in the company can see this, and your colleague is notified.">
      <ActionForm action={giveKudos} submitLabel="Send">
        <Field label="Colleague" required><Select name="toEmployeeId" required defaultValue=""><option value="" disabled>Choose a colleague</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
        <Field label="Company value" required><Select name="value" defaultValue={KUDOS_VALUES[0]}>{KUDOS_VALUES.map((v) => <option key={v}>{v}</option>)}</Select></Field>
        <Field label="What did they do?" required><Textarea name="message" rows={3} required minLength={5} maxLength={400} placeholder="Say what happened and why it mattered" /></Field>
      </ActionForm>
    </Modal>
  );
}
