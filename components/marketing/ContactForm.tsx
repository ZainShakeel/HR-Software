"use client";
import { useFormAction } from "@/components/ui/client";
import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import type { ActionResult } from "@/lib/action";
import { btnPrimary } from "./parts";

const control = "w-full rounded-lg border border-line bg-white px-3.5 text-base text-ink placeholder:text-muted/60 transition-colors hover:border-[#c8ccd6] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const labelCls = "mb-1.5 block text-[14px] font-medium text-ink";

/** Contact form posting to a server action; replaced by a confirmation once the message is stored. */
export function ContactForm({ action }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult> }) {
  const [state, formAction, pending] = useFormAction(action);
  // Controlled fields keep what the visitor typed when the server reports a validation error.
  const [v, setV] = useState({ name: "", company: "", email: "", phone: "", message: "" });
  const bind = (k: keyof typeof v) => ({ value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value })) });

  if (state?.ok) {
    return (
      <div role="status" className="mk-fade-in flex h-full min-h-[420px] flex-col items-center justify-center rounded-xl border border-line bg-white px-6 py-16 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700"><Check className="h-6 w-6" aria-hidden /></span>
        <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink">Thank you. We have your message.</h2>
        <p className="mt-3 max-w-md text-base leading-relaxed text-muted">{state.message ?? "We have received your message and will reply by e-mail."}</p>
      </div>
    );
  }

  return (
    <form onSubmit={formAction} className="relative space-y-5 rounded-xl border border-line bg-white p-5 sm:p-8">
      <div>
        <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">Send us a message</h2>
        <p className="mt-1 text-[14px] text-muted">Fields marked with an asterisk are required.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelCls}>Your name <span className="text-red-600" aria-hidden>*</span></label>
          <input id="cf-name" name="name" {...bind("name")} required maxLength={100} autoComplete="name" className={`${control} h-11`} />
        </div>
        <div>
          <label htmlFor="cf-company" className={labelCls}>Company</label>
          <input id="cf-company" name="company" {...bind("company")} maxLength={120} autoComplete="organization" className={`${control} h-11`} />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelCls}>Work e-mail <span className="text-red-600" aria-hidden>*</span></label>
          <input id="cf-email" name="email" {...bind("email")} type="email" required maxLength={160} autoComplete="email" className={`${control} h-11`} />
        </div>
        <div>
          <label htmlFor="cf-phone" className={labelCls}>Phone</label>
          <input id="cf-phone" name="phone" {...bind("phone")} type="tel" maxLength={30} autoComplete="tel" placeholder="With country code" className={`${control} h-11`} />
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className={labelCls}>How can we help? <span className="text-red-600" aria-hidden>*</span></label>
        <textarea id="cf-message" name="message" {...bind("message")} required rows={6} minLength={10} maxLength={3000} aria-describedby="cf-count" className={`${control} py-3 leading-relaxed`} />
        <p id="cf-count" className="mt-1.5 text-right text-xs tabular-nums text-muted">{v.message.length} / 3,000</p>
      </div>
      {/* Honeypot: real visitors never see or fill this field. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state && !state.ok && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[15px] text-red-800">{state.error}</div>}
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-muted">We only use these details to reply to you.</p>
        <button type="submit" disabled={pending} className={`${btnPrimary} px-6 disabled:opacity-60`}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}Send message{!pending && <ArrowRight className="h-4 w-4" aria-hidden />}
        </button>
      </div>
    </form>
  );
}
