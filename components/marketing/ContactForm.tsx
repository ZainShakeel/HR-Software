"use client";
import { useFormAction } from "@/components/ui/client";
import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import type { ActionResult } from "@/lib/action";

const control = "w-full rounded-2xl border border-noir-900/15 bg-white/70 px-4 text-base text-noir-900 placeholder:text-noir-900/35 transition-colors focus:border-[#86672c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/30";
const labelCls = "mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-noir-900/60";

/** Contact form posting to a server action; replaced by a confirmation once the message is stored. */
export function ContactForm({ action }: { action: (prev: ActionResult | null, fd: FormData) => Promise<ActionResult> }) {
  const [state, formAction, pending] = useFormAction(action);
  // Controlled fields keep what the visitor typed when the server reports a validation error.
  const [v, setV] = useState({ name: "", company: "", email: "", phone: "", message: "" });
  const bind = (k: keyof typeof v) => ({ value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value })) });

  if (state?.ok) {
    return (
      <div role="status" className="mk-fade-in flex h-full min-h-[420px] flex-col items-center justify-center rounded-[28px] border border-noir-900/10 bg-[#fdfbf6] px-6 py-16 text-center shadow-[0_30px_70px_-50px_rgba(4,16,12,.5)]">
        <span className="grid h-16 w-16 place-items-center rounded-full border border-[#86672c]/50 bg-noir-900 text-gold-300"><Check className="h-7 w-7" aria-hidden /></span>
        <h2 className="mt-6 font-display text-3xl font-light tracking-tight text-noir-900 sm:text-4xl">Thank you. Your message is <em className="italic text-[#9a7632]">on its way</em>.</h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-noir-900/65">{state.message ?? "We have received your message and will reply by e-mail."}</p>
      </div>
    );
  }

  return (
    <form onSubmit={formAction} className="relative space-y-6 rounded-[28px] border border-noir-900/10 bg-[#fdfbf6] p-6 shadow-[0_30px_70px_-50px_rgba(4,16,12,.5)] sm:p-9">
      <div>
        <h2 className="font-display text-[28px] font-light tracking-tight text-noir-900">Send us a message</h2>
        <p className="mt-1.5 text-[15px] text-noir-900/60">Fields marked with an asterisk are required.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelCls}>Your name <span className="text-red-600" aria-hidden>*</span></label>
          <input id="cf-name" name="name" {...bind("name")} required maxLength={100} autoComplete="name" className={`${control} h-12`} />
        </div>
        <div>
          <label htmlFor="cf-company" className={labelCls}>Company</label>
          <input id="cf-company" name="company" {...bind("company")} maxLength={120} autoComplete="organization" className={`${control} h-12`} />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelCls}>Work e-mail <span className="text-red-600" aria-hidden>*</span></label>
          <input id="cf-email" name="email" {...bind("email")} type="email" required maxLength={160} autoComplete="email" className={`${control} h-12`} />
        </div>
        <div>
          <label htmlFor="cf-phone" className={labelCls}>Phone</label>
          <input id="cf-phone" name="phone" {...bind("phone")} type="tel" maxLength={30} autoComplete="tel" placeholder="03xx xxxxxxx" className={`${control} h-12`} />
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className={labelCls}>How can we help? <span className="text-red-600" aria-hidden>*</span></label>
        <textarea id="cf-message" name="message" {...bind("message")} required rows={6} minLength={10} maxLength={3000} aria-describedby="cf-count" className={`${control} py-3.5 leading-relaxed`} />
        <p id="cf-count" className="mt-1.5 text-right text-xs tabular-nums text-noir-900/45">{v.message.length} / 3,000</p>
      </div>
      {/* Honeypot: real visitors never see or fill this field. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state && !state.ok && <div role="alert" className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-[15px] text-red-800">{state.error}</div>}
      <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-noir-900/55">We only use these details to reply to you.</p>
        <button type="submit" disabled={pending} className="mk-gold inline-flex h-[52px] items-center justify-center gap-2 rounded-full px-8 text-base font-semibold text-noir-950 disabled:opacity-60">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}Send message{!pending && <ArrowRight className="h-4 w-4" aria-hidden />}
        </button>
      </div>
    </form>
  );
}
