import type { Metadata } from "next";
import { Check } from "lucide-react";
import { MODULES } from "@/components/marketing/content";
import { ModuleIndex } from "@/components/marketing/ModuleIndex";
import { Container, CtaBand, Em, GhostCta, GoldCta, PageHero, SectionHeading } from "@/components/marketing/parts";
import { ProductTour } from "@/components/marketing/ProductTour";

export const metadata: Metadata = {
  title: "Features",
  description: "Everything in NexHR: core HR, geofenced attendance, leave, PKR payroll, recruitment, onboarding, performance, loans and expenses, assets, documents, helpdesk, reports and automation.",
};

export default function FeaturesPage() {
  return (
    <>
      <PageHero eyebrow="Features" title={<>One system for the whole <Em>employee journey</Em>.</>} text="Twelve modules that work from the same employee record, from the first job application to the final settlement.">
        <div data-reveal style={{ "--d": "150ms" } as React.CSSProperties} className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <GoldCta />
          <GhostCta href="/pricing">View pricing</GhostCta>
        </div>
      </PageHero>

      <section aria-labelledby="tour-title" className="bg-ivory text-noir-900">
        <Container className="pb-8 pt-20 sm:pt-28">
          <SectionHeading tone="light" eyebrow="Product tour" id="tour-title" title={<>The six areas you will use <Em tone="light">every week</Em>.</>} text="Sample data, in the shape of the real screens. The tour moves on by itself and pauses while you look." />
          <div data-reveal className="mt-12"><ProductTour /></div>
        </Container>
      </section>

      <section aria-labelledby="all-title" className="bg-ivory text-noir-900">
        <Container className="pb-20 pt-16 sm:pb-28 sm:pt-24">
          <SectionHeading tone="light" eyebrow="Module by module" id="all-title" title={<>Everything, <Em tone="light">in detail</Em>.</>} />
          <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-16">
            <ModuleIndex items={MODULES.map((m) => ({ id: m.id, title: m.title }))} />
            <div className="min-w-0">
              {MODULES.map((m, i) => (
                <article key={m.id} id={m.id} aria-labelledby={`${m.id}-title`} className="scroll-mt-36 border-b border-noir-900/10 py-12 first:pt-8 last:border-0 last:pb-0 lg:scroll-mt-28 lg:py-16 lg:first:pt-0">
                  <div data-reveal className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr] xl:gap-12">
                    <div>
                      <div className="flex items-center gap-4">
                        <span className="grid h-12 w-12 place-items-center rounded-full border border-[#86672c]/40 bg-noir-900 text-gold-300"><m.icon className="h-5 w-5" aria-hidden /></span>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#86672c]">Module {String(i + 1).padStart(2, "0")}</p>
                      </div>
                      <h3 id={`${m.id}-title`} className="mt-6 font-display text-[32px] font-light leading-[1.08] tracking-tight text-noir-900 sm:text-[40px]">{m.title}</h3>
                      <p className="mt-4 text-[17px] leading-relaxed text-noir-900/70">{m.intro}</p>
                    </div>
                    <ul className="grid content-start gap-px overflow-hidden rounded-[24px] border border-noir-900/10 bg-noir-900/10">
                      {m.bullets.map((b) => (
                        <li key={b} className="flex gap-3.5 bg-[#fdfbf6] px-5 py-4 text-[15px] leading-relaxed text-noir-900/85 transition-colors duration-300 hover:bg-white">
                          <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-noir-900 text-gold-300"><Check className="h-3 w-3" /></span>{b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CtaBand title={<>See it with <Em>your own team</Em>.</>} text="Start a free 14-day trial and add your first employees today." />
    </>
  );
}
