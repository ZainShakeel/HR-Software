/** Server-safe building blocks of the marketing site: flat white and cool-grey surfaces, ink text, blue for actions. */
import { Logo } from "@/components/Logo";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { cn } from "@/lib/format";

const btn = "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-[15px] font-semibold transition-colors duration-150";
export const btnPrimary = `${btn} bg-brand-600 text-white hover:bg-brand-700`;
export const btnSecondary = `${btn} border border-line bg-white text-ink hover:border-[#c8ccd6] hover:bg-canvas`;
/** Standard bordered surface. */
export const card = "rounded-xl border border-line bg-white";
/** Inline text link on a navy section. */
export const textLinkOnDark = "inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-brand-300 transition-colors hover:text-white";
/** Inline text link in the action colour. */
export const textLink = "inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-brand-600 transition-colors hover:text-brand-800";

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-5 sm:px-8", className)}>{children}</div>;
}

/** NexHR wordmark drawn in type. `onDark` is used on the navy footer. */
export function Wordmark({ className, onDark }: { className?: string; onDark?: boolean }) {
  return <Logo size={34} onDark={onDark} className={className} />;
}

/** Short label above a heading. */
export function Eyebrow({ children, className, onDark }: { children: React.ReactNode; className?: string; onDark?: boolean }) {
  return <p className={cn("text-[12px] font-semibold uppercase tracking-[0.16em]", onDark ? "text-brand-300" : "text-brand-600", className)}>{children}</p>;
}

/** `onDark` is for headings placed on a navy section. */
export function SectionHeading({ eyebrow, title, text, id, className, onDark }: { eyebrow?: string; title: React.ReactNode; text?: React.ReactNode; id?: string; className?: string; onDark?: boolean }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && <Eyebrow onDark={onDark}>{eyebrow}</Eyebrow>}
      <h2 id={id} className={cn("font-display text-[clamp(1.875rem,3.8vw,2.875rem)] font-bold leading-[1.1] tracking-[-0.03em]", onDark ? "text-white" : "text-ink", eyebrow && "mt-4")}>{title}</h2>
      {text && <p className={cn("mt-4 text-[17px] leading-relaxed", onDark ? "text-white/70" : "text-muted")}>{text}</p>}
    </div>
  );
}

export function PrimaryCta({ href = "/register", children = "Start free trial", className, arrow = true }: { href?: string; children?: React.ReactNode; className?: string; arrow?: boolean }) {
  return <Link href={href} className={cn(btnPrimary, className)}>{children}{arrow && <ArrowRight className="h-4 w-4" aria-hidden />}</Link>;
}

export function SecondaryCta({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return <Link href={href} className={cn(btnSecondary, className)}>{children}</Link>;
}

/**
 * A pair of buttons that closes a section: the trial first, then one other way forward.
 * `onDark` for navy sections. `center` centres the row. The note under it is the same promise everywhere.
 */
export function CtaRow({ onDark, center, className, primary = { href: "/register", label: "Start free trial" }, secondary = { href: "/contact", label: "Talk to our team" }, note = "14-day free trial. No card required." }: {
  onDark?: boolean; center?: boolean; className?: string; primary?: { href: string; label: string }; secondary?: { href: string; label: string } | null; note?: string | null;
}) {
  return (
    <div className={cn(center && "text-center", className)}>
      <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center", center && "sm:justify-center")}>
        <Link href={primary.href} className={cn(btnPrimary, "group")}>{primary.label}<ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
        {secondary && <Link href={secondary.href} className={onDark ? cn(btn, "border border-white/25 text-white hover:border-white/45 hover:bg-white/10") : btnSecondary}>{secondary.label}</Link>}
      </div>
      {note && <p className={cn("mt-3 text-[13px]", onDark ? "text-white/55" : "text-muted")}>{note}</p>}
    </div>
  );
}

/** Page header used by every inner page (the fixed site header sits above it). */
export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: React.ReactNode; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-white">
      <Container className="pb-14 pt-28 sm:pb-20 sm:pt-36">
        <div className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-4 font-display text-[clamp(2.125rem,5vw,3.5rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">{title}</h1>
          {text && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-lg">{text}</p>}
        </div>
        {children}
      </Container>
    </section>
  );
}

/** Accessible accordion built on native <details>. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex min-h-[68px] cursor-pointer items-center justify-between gap-6 py-5 text-[17px] font-semibold leading-snug text-ink hover:text-brand-700">
            <span>{f.q}</span>
            <Plus className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-3xl pb-6 pr-10 text-base leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Closing call to action: a royal-blue card on a light band, so it stands apart from the navy footer below it. */
export function CtaBand({ title, text }: { title?: React.ReactNode; text?: string }) {
  return (
    <section aria-labelledby="cta-title" className="bg-canvas">
      <Container className="py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[28px] bg-brand-600 px-6 py-12 shadow-[0_30px_70px_-30px_rgb(56_72_224/0.75)] sm:px-12 sm:py-14 lg:px-16">
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_100%_0%,rgb(255_255_255/0.22),transparent_55%),radial-gradient(90%_120%_at_0%_100%,rgb(20_24_82/0.55),transparent_60%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.09] [background-image:linear-gradient(rgba(255,255,255,0.9)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:48px_48px]" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16">
            <div className="max-w-2xl">
              <h2 id="cta-title" className="font-display text-[clamp(1.75rem,3.6vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.025em] text-white">{title ?? "Run next month's payroll from NexHR."}</h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/85">{text ?? "Create your workspace, add your people and run attendance, leave and payroll together. The trial lasts 14 days and needs no card."}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-[15px] font-semibold text-brand-700 shadow-[0_10px_30px_-12px_rgb(14_18_48/0.6)] transition-colors hover:bg-brand-50">Start free trial<ArrowRight className="h-4 w-4" aria-hidden /></Link>
              <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-lg border border-white/45 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/15">Talk to us</Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
