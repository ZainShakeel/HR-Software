"use client";
/** Upload form for a machine's log file, with a clear report of what was saved and what could not be matched. */
import { useState, useTransition } from "react";
import { Upload } from "lucide-react";
import type { ActionResult } from "@/lib/action";
import { Button, Field, Input } from "@/components/ui";

type Report = { received: number; days: number; unknownIds: string[]; skipped: string[]; unreadable: number };

export function BiometricImport({ action }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult> }) {
  const [state, setState] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();
  const r = state?.ok ? (state.data as Report) : null;
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(async () => setState(await action(null, fd))); }}>
      <Field label="Log file" required hint="The attendance log exported from the machine to a USB drive (.dat, .txt or .csv), up to 5 MB"><Input type="file" name="file" accept=".dat,.txt,.csv,text/plain,text/csv" required className="max-w-md" /></Field>
      <Button type="submit" disabled={pending}><Upload className="h-4 w-4" />{pending ? "Reading..." : "Upload and update attendance"}</Button>
      {state && !state.ok && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13.5px] text-red-700">{state.error}</p>}
      {r && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[13.5px] leading-relaxed text-emerald-900">
          <p className="font-semibold">{state!.message}</p>
          {r.unknownIds.length > 0 && <p className="mt-2 text-amber-900">No employee matches these machine IDs: <span className="font-mono">{r.unknownIds.join(", ")}</span>. Set each person's Biometric ID on their profile (Job tab, Change shift / work terms), then upload again.</p>}
          {r.unreadable > 0 && <p className="mt-2 text-amber-900">{r.unreadable === 1 ? "1 line could not be read and was ignored." : `${r.unreadable} lines could not be read and were ignored.`}</p>}
          {r.skipped.length > 0 && <ul className="mt-2 list-disc pl-5 text-amber-900">{r.skipped.slice(0, 8).map((x) => <li key={x}>{x}</li>)}</ul>}
        </div>
      )}
    </form>
  );
}
