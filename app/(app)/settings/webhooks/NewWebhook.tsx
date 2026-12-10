"use client";
/** "Add webhook" form. The signing secret is shown once after creating, with a copy button. */
import { useState, useTransition } from "react";
import { Check, Copy, TriangleAlert, Webhook } from "lucide-react";
import type { ActionResult } from "@/lib/action";
import { Button, Checkbox, Field, Input } from "@/components/ui";

export function NewWebhook({ action, events }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult>; events: { key: string; label: string }[] }) {
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const secret = state?.ok ? (state.data as { secret: string }).secret : null;
  if (secret) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-emerald-900"><Check className="h-4 w-4" />Webhook added</p>
        <p className="mt-1 flex items-start gap-2 text-[13px] leading-relaxed text-emerald-900/90"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />Copy the signing secret now. Your server uses it to check that a request really came from NexHR. It cannot be shown again.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-[13px] text-ink ring-1 ring-emerald-200">{secret}</code>
          <Button type="button" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(secret); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* copy by hand */ } }}><Copy className="h-4 w-4" />{copied ? "Copied" : "Copy"}</Button>
          <Button type="button" variant="ghost" onClick={() => setState(null)}>Done</Button>
        </div>
      </div>
    );
  }
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(async () => setState(await action(null, fd))); }}>
      <Field label="Address" required hint="Your server's public https:// address that receives the events"><Input name="url" type="url" required placeholder="https://example.com/hooks/nexhr" className="max-w-xl" /></Field>
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium text-ink">Send me</legend>
        <div className="grid gap-2 sm:grid-cols-2">{events.map((e) => <Checkbox key={e.key} name="events" value={e.key} defaultChecked label={e.label} />)}</div>
      </fieldset>
      {state && !state.ok && <p role="alert" className="text-[13px] text-red-700">{state.error}</p>}
      <Button type="submit" disabled={pending}><Webhook className="h-4 w-4" />{pending ? "Adding..." : "Add webhook"}</Button>
    </form>
  );
}
