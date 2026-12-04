"use client";
/** "Create API key" form. After creating, shows the full key once with a copy button. */
import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, TriangleAlert } from "lucide-react";
import type { ActionResult } from "@/lib/action";
import { Button, Checkbox, Field, Input } from "@/components/ui";

export function NewKey({ action, scopes }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>; scopes: { key: string; label: string; hint: string }[] }) {
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const made = state?.ok ? (state.data as { secret: string; name: string }) : null;

  if (made) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-emerald-900"><Check className="h-4 w-4" />Key "{made.name}" created</p>
        <p className="mt-1 flex items-start gap-2 text-[13px] leading-relaxed text-emerald-900/90"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />Copy it now and keep it somewhere safe. For security it is not stored and cannot be shown again.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code data-testid="api-secret" className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-[13px] text-ink ring-1 ring-emerald-200">{made.secret}</code>
          <Button type="button" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(made.secret); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* select and copy by hand */ } }}><Copy className="h-4 w-4" />{copied ? "Copied" : "Copy"}</Button>
          <Button type="button" variant="ghost" onClick={() => setState(null)}>Done</Button>
        </div>
      </div>
    );
  }
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(async () => setState(await action(null, fd))); }}>
      <Field label="Name" required hint="What will use this key, e.g. Power BI report or Biometric sync"><Input name="name" required maxLength={60} className="max-w-md" /></Field>
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium text-ink">This key may read</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {scopes.map((s) => <Checkbox key={s.key} name="scopes" value={s.key} defaultChecked={s.key === "employees:read"} label={<span><span className="font-medium">{s.label}</span><span className="text-muted"> · {s.hint}</span></span>} />)}
        </div>
      </fieldset>
      {state && !state.ok && <p role="alert" className="text-[13px] text-red-700">{state.error}</p>}
      <Button type="submit" disabled={pending}><KeyRound className="h-4 w-4" />{pending ? "Creating..." : "Create API key"}</Button>
    </form>
  );
}
