"use client";
/** Two-step verification card on the account page: set up with a QR code, see recovery codes once, switch off. */
import { useState, useTransition } from "react";
import { Copy, ShieldCheck, ShieldOff } from "lucide-react";
import type { ActionResult } from "@/lib/action";
import { Badge, Button, Field, Input } from "@/components/ui";
import { ActionForm, Modal } from "@/components/ui/client";
import { confirmTwoStep, disableTwoStep, renewRecoveryCodes, startTwoStep } from "@/app/two-step-actions";

function Codes({ codes }: { codes: string[] }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-semibold text-amber-900">Save these recovery codes now</p>
      <p className="mt-1 text-[13px] leading-relaxed text-amber-900">They are shown only once. Each code works one time if you do not have your phone. Keep them somewhere safe, not on the same phone.</p>
      <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 font-mono text-[14px] text-ink">{codes.map((c) => <li key={c} className="select-all">{c}</li>)}</ul>
      <Button type="button" variant="outline" size="sm" className="mt-3"
        onClick={async () => { try { await navigator.clipboard.writeText(codes.join("\n")); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* the codes stay selectable */ } }}>
        <Copy className="h-3.5 w-3.5" />{copied ? "Copied" : "Copy all"}
      </Button>
    </div>
  );
}

export function TwoStep({ enabled, codesLeft }: { enabled: boolean; codesLeft: number }) {
  const [setup, setSetup] = useState<{ qr: string; key: string } | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [confirmState, setConfirmState] = useState<ActionResult | null>(null);

  if (codes) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2"><Badge tone="green">On</Badge><span className="text-sm text-muted">Two-step verification is protecting your account.</span></div>
        <Codes codes={codes} />
        <Button type="button" onClick={() => { setCodes(null); setSetup(null); }}>I have saved them</Button>
      </div>
    );
  }

  if (enabled) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck className="h-5 w-5" /></span>
          <div className="text-sm leading-relaxed text-muted"><span className="font-semibold text-ink">On.</span> After your password you are asked for a code from your authenticator app. Recovery codes left: <span className="font-medium text-ink">{codesLeft}</span>.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Modal trigger={<Button variant="outline" size="sm">New recovery codes</Button>} title="Create new recovery codes" description="Your old recovery codes stop working.">
            <ActionForm action={async (p, fd) => { const r = await renewRecoveryCodes(p, fd); if (r.ok) setCodes((r.data as { codes: string[] }).codes); return r; }} submitLabel="Create codes">
              <Field label="Your password" required><Input name="password" type="password" autoComplete="current-password" required /></Field>
            </ActionForm>
          </Modal>
          <Modal trigger={<Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700"><ShieldOff className="h-3.5 w-3.5" />Switch off</Button>} title="Switch off two-step verification" description="Your account will be protected by your password only.">
            <ActionForm action={disableTwoStep} submitLabel="Switch off">
              <Field label="Your password" required><Input name="password" type="password" autoComplete="current-password" required /></Field>
            </ActionForm>
          </Modal>
        </div>
      </div>
    );
  }

  if (setup) {
    return (
      <div className="space-y-4">
        <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed text-muted">
          <li>Install an authenticator app on your phone (Google Authenticator, Microsoft Authenticator or Authy, all free).</li>
          <li>In the app choose to add an account and scan this QR code.</li>
          <li>Enter the 6-digit code the app shows.</li>
        </ol>
        <div className="flex flex-wrap items-center gap-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setup.qr} alt="QR code for your authenticator app" width={176} height={176} className="rounded-xl border border-line bg-white p-2" />
          <div className="min-w-0 text-sm text-muted">
            <div>Cannot scan? Type this key into the app:</div>
            <code className="mt-1 block select-all break-all rounded-lg bg-canvas px-3 py-2 font-mono text-[13px] text-ink">{setup.key}</code>
          </div>
        </div>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(async () => { const r = await confirmTwoStep(null, fd); setConfirmState(r); if (r.ok) setCodes((r.data as { codes: string[] }).codes); }); }}>
          <Field label="Code from the app" required><Input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required className="w-40 text-center font-mono text-lg tracking-[0.25em]" /></Field>
          <Button type="submit" disabled={pending}>{pending ? "Checking..." : "Switch on"}</Button>
          <Button type="button" variant="ghost" onClick={() => { setSetup(null); setConfirmState(null); }}>Cancel</Button>
        </form>
        {confirmState && !confirmState.ok && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13.5px] text-red-700">{confirmState.error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-muted">Add a second step when you sign in: after your password, NexHR asks for a 6-digit code from an app on your phone. Even if someone learns your password, they cannot get in without your phone.</p>
      <Button type="button" disabled={pending} onClick={() => start(async () => { setError(null); const r = await startTwoStep(); if (r.ok) setSetup(r.data as { qr: string; key: string }); else setError(r.error ?? "Something went wrong."); })}>
        <ShieldCheck className="h-4 w-4" />{pending ? "Preparing..." : "Set up two-step verification"}
      </Button>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[13.5px] text-red-700">{error}</p>}
    </div>
  );
}
