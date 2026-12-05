"use client";
/** Raise many salaries at once: choose who and how much, preview the effect, then apply. */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TrendingUp } from "lucide-react";
import { Button, Checkbox, Field, FormGrid, Input, Select } from "@/components/ui";
import { Modal, useCloseModal, useToast } from "@/components/ui/client";
import { bulkIncrement } from "@/app/(app)/payroll/actions";

interface Preview { count: number; skipped: number; before: string; after: string; increase: string; sample: { name: string; from: string; to: string }[] }

function Form({ departments, today, currency }: { departments: { id: string; name: string }[]; today: string; currency: string }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [mode, setMode] = useState("PERCENT");
  const toast = useToast(), close = useCloseModal(), router = useRouter();
  const run = (form: HTMLFormElement, apply: boolean) => {
    const fd = new FormData(form);
    if (apply) fd.set("apply", "1");
    start(async () => {
      const r = await bulkIncrement(null, fd);
      if (!r.ok) { setError(r.error ?? "Something went wrong."); return; }
      setError(null);
      if (apply) { toast(r.message ?? "Salaries updated", true); close(); router.refresh(); } else setPreview(r.data as Preview);
    });
  };
  return (
    <form className="space-y-4" onChange={() => setPreview(null)} onSubmit={(e) => { e.preventDefault(); run(e.currentTarget, !!preview); }}>
      <Field label="Apply to" required>
        <Select name="departmentId" defaultValue=""><option value="">All employees</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name} department</option>)}</Select>
      </Field>
      <FormGrid>
        <Field label="Increase by" required>
          <Select name="mode" value={mode} onChange={(e) => setMode(e.target.value)}><option value="PERCENT">Percent</option><option value="FIXED">Fixed amount ({currency}) on basic salary</option></Select>
        </Field>
        <Field label={mode === "PERCENT" ? "Percent" : `Amount (${currency})`} required hint={mode === "PERCENT" ? "e.g. 10 for a 10% raise" : "Added to each person's basic salary"}><Input name="value" type="number" min={0.01} step="0.01" required /></Field>
      </FormGrid>
      {mode === "PERCENT" && <Checkbox name="allowances" defaultChecked label="Raise allowances by the same percent (house rent, medical and so on). Untick to raise the basic salary only." />}
      <FormGrid>
        <Field label="Effective from" required hint="Payroll months from this date use the new salary"><Input name="effectiveFrom" type="date" required defaultValue={today} /></Field>
        <Field label="Round basic salary to" hint="Keeps salaries on tidy numbers">
          <Select name="roundTo" defaultValue="1"><option value="1">Nearest 1</option><option value="10">Nearest 10</option><option value="100">Nearest 100</option><option value="500">Nearest 500</option><option value="1000">Nearest 1,000</option></Select>
        </Field>
      </FormGrid>
      <Field label="Note" hint="Shown in each employee's salary history"><Input name="note" maxLength={120} placeholder="Annual increment 2027" /></Field>

      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13.5px] text-red-700">{error}</p>}
      {preview && (
        <div role="status" className="rounded-xl border border-brand-200 bg-brand-50 p-4 text-[13.5px] leading-relaxed text-brand-900">
          <p className="font-semibold">{preview.count} employee{preview.count === 1 ? "" : "s"} will get the new salary.</p>
          <p className="mt-1">Monthly gross payroll: {preview.before} to {preview.after} (an increase of {preview.increase} per month).</p>
          {preview.skipped > 0 && <p className="mt-1">{preview.skipped} skipped: no salary set yet, joining after the effective date, or a salary change already dated later.</p>}
          <ul className="mt-2 space-y-0.5 text-[13px]">{preview.sample.map((x) => <li key={x.name}>{x.name}: {x.from} to {x.to}</li>)}</ul>
          <p className="mt-2 text-[12.5px]">Check the numbers, then press Apply. Each employee is notified and the change is saved in their salary history.</p>
        </div>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
        <Button type="submit" disabled={pending}>{pending ? "Working..." : preview ? "Apply increment" : "Preview"}</Button>
      </div>
    </form>
  );
}

export function BulkIncrement(props: { departments: { id: string; name: string }[]; today: string; currency: string }) {
  return (
    <Modal trigger={<Button variant="outline"><TrendingUp className="h-4 w-4" />Bulk increment</Button>} title="Bulk salary increment" description="Raise the salary of everyone, or of one department, in one go." size="lg">
      <Form {...props} />
    </Modal>
  );
}
