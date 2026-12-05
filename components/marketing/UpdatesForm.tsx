"use client";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useFormAction } from "@/components/ui/client";
import { subscribeUpdates } from "@/app/(marketing)/newsletter-action";

/** Footer e-mail box: "Get product updates". */
export function UpdatesForm() {
  const [state, onSubmit, pending] = useFormAction(subscribeUpdates);
  if (state?.ok) return <p role="status" className="mt-5 inline-flex items-center gap-2 text-[14px] text-white/85"><Check className="h-4 w-4 text-brand-300" strokeWidth={3} />{state.message}</p>;
  return (
    <form onSubmit={onSubmit} className="mt-5 max-w-xs" noValidate>
      <label htmlFor="updates-email" className="text-[13px] font-semibold text-white">Get product updates</label>
      <div className="mt-2 flex h-11 items-stretch overflow-hidden rounded-lg bg-white/[0.07] ring-1 ring-white/15 focus-within:ring-brand-400">
        <input id="updates-email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" className="min-w-0 flex-1 bg-transparent px-3 text-[14px] text-white placeholder:text-white/40 focus:outline-none" />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button type="submit" disabled={pending} aria-label="Subscribe" className="grid w-11 shrink-0 place-items-center bg-brand-600 text-white hover:bg-brand-500 disabled:opacity-60">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}</button>
      </div>
      {state && !state.ok && <p role="alert" className="mt-2 text-[12.5px] text-red-300">{state.error}</p>}
      <p className="mt-2 text-[12px] text-white/70">Occasional news about new features. No spam.</p>
    </form>
  );
}
