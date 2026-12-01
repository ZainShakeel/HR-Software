/** Server-safe building blocks of the marketing site ("Emerald Noir" look). */
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { cn } from "@/lib/format";

type Tone = "dark" | "light";

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-5 sm:px-8", className)}>{children}</div>;
}

/** NexHR wordmark drawn in type, so it sits cleanly on dark surfaces. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span aria-hidden className="grid h-8 w-8 place-items-center rounded-[10px] border border-gold-400/50 bg-gradient-to-b from-noir-700 to-noir-900 font-display text-[17px] italic leading-none text-gold-300">N</span>
      <span className="font-display text-[22px] leading-none tracking-tight text-ivory">Nex<span className="text-gold-300">HR</span></span>
    </span>
  );
}

/** Small uppercase gold label with a hairline. */
export function Eyebrow({ children, tone = "dark", center, className }: { children: React.ReactNode; tone?: Tone; center?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] sm:text-xs", tone === "dark" ? "text-gold-300" : "text-[#86672c]", center && "justify-center", className)}>
      <span aria-hidden className={cn("h-px w-8 shrink-0", tone === "dark" ? "bg-gold-400/60" : "bg-[#86672c]/60")} />
      <span>{children}</span>
      {center && <span aria-hidden className={cn("h-px w-8 shrink-0", tone === "dark" ? "bg-gold-400/60" : "bg-[#86672c]/60")} />}
    </p>
  );
}

/** Italic gold emphasis inside a serif headline. */
export function Em({ children, tone = "dark" }: { children: React.ReactNode; tone?: Tone }) {
  return <em className={cn("italic", tone === "dark" ? "mk-gold-text" : "text-[#9a7632]")}>{children}</em>;
}

export function SectionHeading({ eyebrow, title, text, tone = "dark", align = "left", id, className }: {
  eyebrow?: string; title: React.ReactNode; text?: React.ReactNode; tone?: Tone; align?: "left" | "center"; id?: string; className?: string;
}) {
  const center = align === "center";
  return (
    <div data-reveal className={cn("max-w-3xl", center && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow tone={tone} center={center}>{eyebrow}</Eyebrow>}
      <h2 id={id} className={cn("font-display text-[clamp(2rem,4.6vw,3.6rem)] font-light leading-[1.05] tracking-[-0.025em]", eyebrow && "mt-5", tone === "dark" ? "text-ivory/90" : "text-noir-900")}>{title}</h2>
      {text && <p className={cn("mt-5 max-w-2xl text-base leading-relaxed sm:text-[17px]", center && "mx-auto", tone === "dark" ? "text-ivory/65" : "text-noir-900/70")}>{text}</p>}
    </div>
  );
}

export function GoldCta({ href = "/register", children = "Start free trial", className, arrow = true }: { href?: string; children?: React.ReactNode; className?: string; arrow?: boolean }) {
  return (
    <Link href={href} className={cn("mk-gold group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold text-noir-950", className)}>
      {children}{arrow && <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
    </Link>
  );
}

export function GhostCta({ href, children, tone = "dark", className }: { href: string; children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex h-12 items-center justify-center gap-2 rounded-full border px-7 text-[15px] font-medium transition-colors duration-300",
      tone === "dark" ? "border-ivory/20 text-ivory/90 hover:border-gold-400/60 hover:bg-ivory/5 hover:text-gold-200" : "border-noir-900/20 text-noir-900 hover:border-noir-900/50 hover:bg-noir-900/5", className)}>
      {children}<ArrowUpRight className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** Dark page header used by every inner page (the fixed site header floats above it). */
export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: React.ReactNode; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-noir-950">
      <div aria-hidden className="mk-grid absolute inset-0" />
      <div aria-hidden className="absolute left-1/2 top-[-18rem] h-[36rem] w-[62rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.34),transparent)]" />
      <div aria-hidden className="absolute right-[-10rem] top-10 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(212,182,118,.13),transparent)]" />
      <Container className="relative pb-16 pt-36 sm:pb-24 sm:pt-44">
        <div data-reveal className="max-w-4xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-6 font-display text-[clamp(2.5rem,6.4vw,5rem)] font-light leading-[1.02] tracking-[-0.03em] text-ivory/90">{title}</h1>
          {text && <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-ivory/65 sm:text-lg">{text}</p>}
        </div>
        {children}
      </Container>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />
    </section>
  );
}

/** Accessible accordion built on native <details>. */
export function Faq({ items, tone = "light" }: { items: { q: string; a: string }[]; tone?: Tone }) {
  const dark = tone === "dark";
  return (
    <div className={cn("divide-y border-y", dark ? "divide-ivory/10 border-ivory/10" : "divide-noir-900/10 border-noir-900/10")}>
      {items.map((f, i) => (
        <details key={f.q} data-reveal style={{ "--d": `${Math.min(i, 5) * 60}ms` } as React.CSSProperties} className="group">
          <summary className={cn("flex min-h-[64px] cursor-pointer items-center justify-between gap-6 py-5 font-display text-[19px] leading-snug tracking-tight sm:text-[22px]", dark ? "text-ivory/90" : "text-noir-900")}>
            <span>{f.q}</span>
            <span aria-hidden className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-300 group-open:rotate-45", dark ? "border-ivory/20 text-gold-300 group-open:border-gold-400/60" : "border-noir-900/20 text-[#86672c] group-open:border-[#86672c]/60 group-open:bg-noir-900 group-open:text-gold-300")}>
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className={cn("max-w-3xl pb-6 pr-12 text-base leading-relaxed", dark ? "text-ivory/65" : "text-noir-900/70")}>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Closing call to action. */
export function CtaBand({ title, text }: { title?: React.ReactNode; text?: string }) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-noir-900">
      <div aria-hidden className="mk-grid absolute inset-0" />
      <div aria-hidden className="absolute bottom-[-22rem] left-1/2 h-[40rem] w-[70rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(15,143,99,.4),transparent)]" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />
      <Container className="relative py-24 text-center sm:py-32">
        <div data-reveal className="mx-auto max-w-3xl">
          <Eyebrow center>Fourteen days, on us</Eyebrow>
          <h2 id="cta-title" className="mt-6 font-display text-[clamp(2.2rem,5.6vw,4.4rem)] font-light leading-[1.03] tracking-[-0.03em] text-ivory/90">
            {title ?? <>Close this month <Em>from one place</Em>.</>}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-ivory/65">{text ?? "Create your workspace, add your people and run attendance, leave and payroll together. No card is required for the trial."}</p>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <GoldCta />
            <GhostCta href="/contact">Talk to us</GhostCta>
          </div>
        </div>
      </Container>
    </section>
  );
}
