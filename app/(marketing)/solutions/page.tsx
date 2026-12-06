import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Container, CtaBand, PageHero, PrimaryCta, SectionHeading, CtaRow } from "@/components/marketing/parts";
import { DEMO_URL, INDUSTRIES, NEEDS } from "@/components/marketing/solutions";
import { cn } from "@/lib/format";

export const metadata: Metadata = {
  title: "Solutions by industry",
  description: "How NexHR fits technology, retail, hospitality, healthcare, manufacturing, education, professional services and logistics teams: shifts, geofenced attendance, leave, payroll and more.",
};

/** Industries shown on a navy band, for rhythm. */
const NAVY = new Set(["hospitality", "education"]);
const demoBtn = "inline-flex h-11 items-center justify-center rounded-lg px-5 text-[15px] font-semibold transition-colors";

export default function SolutionsPage() {
  return (
    <>
      <PageHero eyebrow="Solutions" title="HR and payroll that fits how your industry works." text="The same product, set up for the way your teams work: shifts or flexible hours, one office or many branches, monthly payroll in your own currency.">
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Industries">
          {INDUSTRIES.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink ring-1 ring-line transition-colors hover:text-brand-700 hover:ring-brand-300"><s.icon className="h-4 w-4 text-brand-600" aria-hidden />{s.name}</a></li>
          ))}
        </ul>
        <CtaRow className="mt-8" />
      </PageHero>

      {INDUSTRIES.map((s, i) => {
        const navy = NAVY.has(s.id);
        return (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className={cn("scroll-mt-20", navy ? "mk-dark mk-navy" : i % 2 ? "mk-wash-alt" : "mk-wash")}>
            <Container className="grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
              <div data-reveal className="lg:col-span-5">
                <span className={cn("grid h-12 w-12 place-items-center rounded-2xl", navy ? "bg-white/10 text-brand-200" : "bg-brand-50 text-brand-600")}><s.icon className="h-[22px] w-[22px]" aria-hidden /></span>
                <h2 id={`${s.id}-title`} className={cn("mt-6 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.03em]", navy ? "text-white" : "text-ink")}>{s.name}</h2>
                <p className={cn("mt-4 text-[17px] leading-relaxed", navy ? "text-white/70" : "text-muted")}>{s.challenge}</p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <PrimaryCta className={navy ? "mk-cta-glow hover:bg-brand-500" : undefined} />
                  <a href={DEMO_URL} target="_blank" rel="noopener noreferrer" className={cn(demoBtn, navy ? "border border-white/25 text-white hover:bg-white/10" : "border border-line bg-white text-ink hover:border-brand-300")}>Book a demo</a>
                </div>
              </div>
              <ul data-reveal className={cn("divide-y lg:col-span-6 lg:col-start-7", navy ? "divide-white/10 border-y border-white/10" : "divide-line border-y border-line")}>
                {s.bullets.map((b) => (
                  <li key={b} className={cn("flex gap-3.5 py-4 text-[16px] leading-relaxed", navy ? "text-white/85" : "text-ink")}>
                    <span aria-hidden className={cn("mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full", navy ? "bg-brand-500/25 text-brand-200" : "bg-brand-50 text-brand-600")}><Check className="h-3.5 w-3.5" /></span>{b}
                  </li>
                ))}
              </ul>
            </Container>
          </section>
        );
      })}

      <section aria-labelledby="needs-title" className="bg-white">
        <Container className="py-16 sm:py-24">
          <div data-reveal><SectionHeading eyebrow="By need" id="needs-title" title="Or start from how your team works" /></div>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {NEEDS.map((s, i) => (
              <li key={s.id} id={s.id} data-reveal style={{ "--d": `${i * 80}ms` } as React.CSSProperties} className="mk-shadow scroll-mt-24 rounded-3xl bg-white p-6 ring-1 ring-line/70 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><s.icon className="h-[22px] w-[22px]" aria-hidden /></span>
                <h3 className="mt-6 font-display text-[20px] font-bold tracking-tight text-ink">{s.name}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.challenge}</p>
                <ul className="mt-5 space-y-2.5 text-[14px] leading-snug text-ink">
                  {s.bullets.map((b) => <li key={b} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{b}</li>)}
                </ul>
              </li>
            ))}
          </ul>
          <CtaRow center className="mt-12" secondary={{ href: "/pricing", label: "See pricing" }} />
        </Container>
      </section>

      <CtaBand title="See NexHR set up for your kind of team." text="Start a free 14-day trial with every module, or message us and we will walk you through it." />
    </>
  );
}
